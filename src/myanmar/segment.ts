import type { MyanmarSegmentOptions } from '../types.js';
import { normalizeMyanmar } from './normalize.js';

/**
 * Myanmar syllable segmentation regex:
 *
 * Matches a full Myanmar orthographic syllable in logical Unicode order:
 * 1. Optional Kinzi: င + ် + ္ (\u1004\u103A\u1039) attached to the base consonant
 * 2. Base consonant / independent vowel / symbol ([\u1000-\u102A\u103F\u104E])
 * 3. Optional stacked subjoined consonant(s): (?:\u1039[\u1000-\u1021])+
 * 4. Optional medials: [\u103B-\u103E]*
 * 5. Optional dependent vowels, anusvara, asat, tone marks: [\u102B-\u1032\u1036-\u1038\u103A]*
 * 6. Optional coda consonant with Asat (and optional tone marks) that is NOT the start of a Kinzi:
 *    (?:[\u1000-\u1021]\u103A[\u1037\u1038]?(?!\u1039))+
 *
 * Also handles:
 * - Myanmar digits ([\u1040-\u1049]+)
 * - Myanmar punctuation ([\u104A\u104B])
 * - Whitespace runs (\s+)
 * - Non-Myanmar tokens (Latin words, ASCII digits, other scripts, punctuation)
 */
const MYANMAR_TOKEN_RE = new RegExp(
  [
    // Special ligature/abbreviation ၎င်း
    '\\u104E\\u1004\\u103A\\u1038',
    // Full Myanmar syllable with optional kinzi, stacked consonants, medials, vowels, and asat coda(s)
    '(?:\\u1004\\u103A\\u1039)?[\\u1000-\\u102A\\u103F\\u104E](?:\\u1039[\\u1000-\\u1021])*[\\u103B-\\u103E]*[\\u102B-\\u1032\\u1036-\\u1038\\u103A]*(?:[\\u1000-\\u1021]\\u103A[\\u1037\\u1038]?(?!\\u1039))*',
    // Myanmar digit sequences
    '[\\u1040-\\u1049]+',
    // Myanmar punctuation
    '[\\u104A\\u104B]',
    // Whitespace runs
    '\\s+',
    // Non-Myanmar word-like sequences (Latin/digits/etc.)
    '[\\p{L}\\p{N}]+',
    // Any remaining single character / punctuation
    '[^\\s\\u1000-\\u109F\\p{L}\\p{N}]',
  ].join('|'),
  'gu',
);

const WHITESPACE_RE = /^\s+$/;
const MYANMAR_TOKEN_CHECK_RE = /[\u1000-\u109F]/;

/**
 * Segments Myanmar Unicode text into syllables while keeping kinzi (င်္ + base),
 * stacked consonants (္ + C), and asat-bearing codas (C + ်) attached to their syllable.
 */
export function segmentMyanmarSyllables(
  input: string,
  options: MyanmarSegmentOptions = {},
): string[] {
  const {
    normalize = false,
    includeWhitespace = false,
    includeNonMyanmar = true,
  } = options;

  const text = normalize ? normalizeMyanmar(input).text : input;
  if (text.length === 0) {
    return [];
  }

  const rawTokens = text.match(MYANMAR_TOKEN_RE);
  if (!rawTokens) {
    return [];
  }

  const tokens: string[] = [];
  for (const token of rawTokens) {
    if (WHITESPACE_RE.test(token)) {
      if (includeWhitespace) {
        tokens.push(token);
      }
      continue;
    }

    if (!includeNonMyanmar && !MYANMAR_TOKEN_CHECK_RE.test(token)) {
      continue;
    }

    tokens.push(token);
  }

  return tokens;
}
