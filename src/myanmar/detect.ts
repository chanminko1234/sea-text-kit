import type {
  MyanmarDetectionResult,
  MyanmarEncoding,
  NormalizationWarning,
} from '../types.js';

const MYANMAR_CHAR_RE = /[\u1000-\u109F]/;
const MYANMAR_LETTER_RE = /[\u1000-\u102A\u103F\u104E]/;

// Strong Zawgyi-specific code points (stacked glyphs, kinzi, medial variants, dot variants)
const ZAWGYI_EXCLUSIVE_RE = /[\u1060-\u1097]/g;
const ZAWGYI_TALL_U_RE = /[\u1033\u1034\u105A]/g;

// Visual-order vowel E (U+1031) placed BEFORE a consonant or Zawgyi medial ra
const ZAWGYI_VISUAL_E_RE =
  /(?:^|[\s\u104A\u104B.,!?;:()[\]"'\-\u102B-\u1030\u1032\u1036-\u103A])\u1031[\u1000-\u1021\u103B\u107E-\u1084]/g;

// Visual-order medial ra (U+103B) placed BEFORE a consonant
const ZAWGYI_VISUAL_RA_RE =
  /(?:^|[\s\u104A\u104B.,!?;:()[\]"'\-\u102B-\u1032\u1036-\u103A])\u103B[\u1000-\u1021]/g;

// U+1039 (Asat in Zawgyi, Virama in Unicode) NOT followed by a consonant
const ZAWGYI_TRAILING_ASAT_RE = /\u1039(?![\u1000-\u1021])/g;

// U+103A (Medial Ya in Zawgyi, Asat in Unicode) followed by dependent vowels or medials
const ZAWGYI_YA_BEFORE_VOWEL_RE =
  /\u103A[\u102B-\u1030\u1032-\u1034\u1036\u103C\u103D]/g;

// Strong Unicode-specific signals
const UNICODE_MEDIAL_HA_RE = /\u103E/g;
const UNICODE_KINZI_RE = /\u1004\u103A\u1039[\u1000-\u1021]/g;
const UNICODE_LOGICAL_ASAT_RE =
  /[\u1000-\u1021\u102B\u102C]\u103A(?=$|[\s\u1000-\u102A\u1037\u1038\u1039\u104A\u104B.,!?;:()[\]"'\-])/g;
const UNICODE_LOGICAL_E_RE =
  /[\u1000-\u1021][\u103B-\u103E]*\u1031(?=$|[\s\u102B\u102C\u1037\u1038\u103A\u104A\u104B.,!?;:()[\]"'\-])/g;
const UNICODE_MEDIAL_PAIR_RE = /[\u1000-\u1021][\u103B\u103C][\u103D\u103E]/g;

function countMatches(input: string, regex: RegExp): number {
  const matches = input.match(regex);
  return matches ? matches.length : 0;
}

/**
 * Detects whether Myanmar text is encoded in Unicode, Zawgyi-One, mixed, or neutral.
 * Returns a confidence score in [0, 1] and non-fatal warnings when mixed or ambiguous.
 */
export function detectMyanmarEncoding(input: string): MyanmarDetectionResult {
  if (!MYANMAR_CHAR_RE.test(input)) {
    return {
      encoding: 'neutral',
      confidence: 1,
      scores: { unicode: 0, zawgyi: 0 },
      warnings: [],
    };
  }

  const zawgyiScore =
    countMatches(input, ZAWGYI_EXCLUSIVE_RE) * 5 +
    countMatches(input, ZAWGYI_TALL_U_RE) * 4 +
    countMatches(input, ZAWGYI_VISUAL_E_RE) * 5 +
    countMatches(input, ZAWGYI_VISUAL_RA_RE) * 4 +
    countMatches(input, ZAWGYI_TRAILING_ASAT_RE) * 5 +
    countMatches(input, ZAWGYI_YA_BEFORE_VOWEL_RE) * 4;

  const unicodeScore =
    countMatches(input, UNICODE_MEDIAL_HA_RE) * 5 +
    countMatches(input, UNICODE_KINZI_RE) * 6 +
    countMatches(input, UNICODE_LOGICAL_ASAT_RE) * 3 +
    countMatches(input, UNICODE_LOGICAL_E_RE) * 4 +
    countMatches(input, UNICODE_MEDIAL_PAIR_RE) * 4;

  const total = unicodeScore + zawgyiScore;
  const warnings: NormalizationWarning[] = [];

  if (total === 0) {
    if (MYANMAR_LETTER_RE.test(input)) {
      warnings.push({
        code: 'AMBIGUOUS_MYANMAR_TEXT',
        message:
          'Myanmar characters are present, but no distinguishing Unicode or Zawgyi marks were found.',
      });
    }
    return {
      encoding: 'neutral',
      confidence: MYANMAR_LETTER_RE.test(input) ? 0.5 : 1,
      scores: { unicode: 0, zawgyi: 0 },
      warnings,
    };
  }

  const minScore = Math.min(unicodeScore, zawgyiScore);
  const maxScore = Math.max(unicodeScore, zawgyiScore);
  const minorityRatio = minScore / total;

  let encoding: MyanmarEncoding;
  let confidence: number;

  if (minScore >= 3 && minorityRatio >= 0.15) {
    encoding = 'mixed';
    confidence = Number((1 - Math.abs(unicodeScore - zawgyiScore) / total).toFixed(3));
    // Ensure mixed confidence reflects presence of both signals (at least 0.5)
    confidence = Math.max(0.5, Number((0.5 + minorityRatio).toFixed(3)));
    warnings.push({
      code: 'MIXED_MYANMAR_ENCODING',
      message:
        'Input contains both Unicode and Zawgyi Myanmar signals. Per-segment normalization is recommended to avoid corrupting valid Unicode text.',
    });
  } else if (zawgyiScore > unicodeScore) {
    encoding = 'zawgyi';
    confidence = Number((maxScore / total).toFixed(3));
  } else {
    encoding = 'unicode';
    confidence = Number((maxScore / total).toFixed(3));
  }

  if (encoding !== 'mixed' && confidence < 0.75) {
    warnings.push({
      code: 'LOW_CONFIDENCE_ENCODING',
      message: `Detected Myanmar encoding "${encoding}" with low confidence (${confidence}).`,
    });
  }

  return {
    encoding,
    confidence,
    scores: { unicode: unicodeScore, zawgyi: zawgyiScore },
    warnings,
  };
}
