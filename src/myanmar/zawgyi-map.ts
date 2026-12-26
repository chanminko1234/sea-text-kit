/**
 * Zawgyi-One to Myanmar Unicode conversion table and reordering rules.
 *
 * Uses single-pass code-point mapping after visual-to-logical reordering so that
 * overlapping code points (U+1039..U+103E) are never double-converted.
 */

const ZAWGYI_STACKED_CONSONANT_MAP: Readonly<Record<string, string>> = {
  '\u1060': '\u1039\u1000', // ္က
  '\u1061': '\u1039\u1001', // ္ခ
  '\u1062': '\u1039\u1002', // ္ဂ
  '\u1063': '\u1039\u1003', // ္ဃ
  '\u1065': '\u1039\u1005', // ္စ
  '\u1066': '\u1039\u1006', // ္ဆ
  '\u1067': '\u1039\u1006', // ္ဆ (variant)
  '\u1068': '\u1039\u1007', // ္ဇ
  '\u1069': '\u1039\u1008', // ္ဈ
  '\u106C': '\u1039\u100B', // ္ဋ
  '\u106D': '\u1039\u100C', // ္ဌ
  '\u1070': '\u1039\u100F', // ္ဏ
  '\u1071': '\u1039\u1010', // ္တ
  '\u1072': '\u1039\u1010', // ္တ (variant)
  '\u1073': '\u1039\u1011', // ္ထ
  '\u1074': '\u1039\u1011', // ္ထ (variant)
  '\u1075': '\u1039\u1012', // ္ဒ
  '\u1076': '\u1039\u1013', // ္ဓ
  '\u1077': '\u1039\u1014', // ္န
  '\u1078': '\u1039\u1015', // ္ပ
  '\u1079': '\u1039\u1016', // ္ဖ
  '\u107A': '\u1039\u1017', // ္ဗ
  '\u107B': '\u1039\u1018', // ္ဘ
  '\u107C': '\u1039\u1019', // ္မ
  '\u1085': '\u1039\u101C', // ္လ
};

const ZAWGYI_CHAR_MAP: Readonly<Record<string, string>> = {
  // Overlapping code points mapped in a single pass
  '\u1039': '\u103A', // Zawgyi Asat -> Unicode Asat
  '\u103A': '\u103B', // Zawgyi Medial Ya -> Unicode Medial Ya
  '\u103C': '\u103D', // Zawgyi Medial Wa -> Unicode Medial Wa
  '\u103D': '\u103E', // Zawgyi Medial Ha -> Unicode Medial Ha
  // Tall U / UU
  '\u1033': '\u102F',
  '\u1034': '\u1030',
  // Glyph variants
  '\u105A': '\u102B\u103A', // ါ်
  '\u106A': '\u1009', // ဉ
  '\u106B': '\u100A', // ည
  '\u106E': '\u100D\u1039\u100D', // ဍ္ဍ
  '\u106F': '\u100E\u1039\u100D', // ဎ္ဍ
  '\u107D': '\u103B', // Medial Ya variant
  '\u1086': '\u103F', // Great Sa ဿ
  '\u1087': '\u103E', // Medial Ha variant
  '\u1088': '\u103E\u102F', // Medial Ha + U
  '\u1089': '\u103E\u1030', // Medial Ha + UU
  '\u108A': '\u103D\u103E', // Medial Wa + Ha
  '\u108E': '\u102D\u1036', // I + Anusvara
  '\u108F': '\u1014', // Na variant
  '\u1090': '\u101B', // Ra variant
  '\u1091': '\u100F\u1039\u100D', // ဏ္ဍ
  '\u1092': '\u100B\u1039\u100C', // ဋ္ဌ
  '\u1094': '\u1037', // Dot below variant
  '\u1095': '\u1037', // Dot below variant
  '\u1096': '\u1039\u1010\u103D', // Stacked Ta + Wa
  '\u1097': '\u100B\u1039\u100B', // ဋ္ဋ
  ...ZAWGYI_STACKED_CONSONANT_MAP,
};

const SINGLE_PASS_MAP_RE =
  /[\u1033\u1034\u1039\u103A\u103C\u103D\u105A\u1060-\u1063\u1065-\u107D\u1085-\u108A\u108E-\u1092\u1094-\u1097]/g;

// Zawgyi visual medial ra glyphs: U+103B and U+107E..U+1084
const ZAWGYI_RA_CLASS = '\\u103B\\u107E-\\u1084';
const ZAWGYI_BASE_CLASS = '\\u1000-\\u1021\\u106A\\u106B\\u108F\\u1090';

// Visual prefix: optional vowel E (U+1031) and/or medial ra before a base consonant
const VISUAL_E_AND_RA_RE = new RegExp(
  `(\\u1031)?([${ZAWGYI_RA_CLASS}])([${ZAWGYI_BASE_CLASS}])`,
  'g',
);

const VISUAL_E_ONLY_RE = new RegExp(
  `\\u1031([${ZAWGYI_BASE_CLASS}])`,
  'g',
);

// Zawgyi Kinzi (U+1064, U+108B, U+108C, U+108D) is stored AFTER the base consonant
const ZAWGYI_KINZI_RE = new RegExp(
  `([${ZAWGYI_BASE_CLASS}])([\\u1064\\u108B\\u108C\\u108D])`,
  'g',
);

// Placeholder for converted medial ra so single-pass map does not touch it
const MEDIAL_RA_PLACEHOLDER = '\uE001';
const KINZI_PLACEHOLDER = '\uE002';

/**
 * Converts legacy Zawgyi-One Myanmar text into standard Myanmar Unicode.
 * Caller should typically follow this with `reorderMyanmarMarks()` for canonical mark order.
 */
export function zawgyiToUnicode(input: string): string {
  let text = input;

  // 1. Expand kinzi ligatures (U+108B..U+108D) and move kinzi before base consonant
  text = text.replace(ZAWGYI_KINZI_RE, (_m, base: string, kinzi: string) => {
    const trailingVowel =
      kinzi === '\u108B'
        ? '\u102D'
        : kinzi === '\u108C'
          ? '\u102E'
          : kinzi === '\u108D'
            ? '\u1036'
            : '';
    return `${KINZI_PLACEHOLDER}${base}${trailingVowel}`;
  });

  // Handle standalone kinzi if present without a preceding consonant
  text = text
    .replace(/\u1064/g, KINZI_PLACEHOLDER)
    .replace(/\u108B/g, `${KINZI_PLACEHOLDER}\u102D`)
    .replace(/\u108C/g, `${KINZI_PLACEHOLDER}\u102E`)
    .replace(/\u108D/g, `${KINZI_PLACEHOLDER}\u1036`);

  // 2. Reorder visual-order vowel E (U+1031) + medial ra before consonant -> logical order
  text = text.replace(
    VISUAL_E_AND_RA_RE,
    (_m, vowelE: string | undefined, _ra: string, base: string) => {
      return `${base}${MEDIAL_RA_PLACEHOLDER}${vowelE ?? ''}`;
    },
  );

  // 3. Reorder remaining visual-order vowel E (U+1031) before consonant -> logical order
  text = text.replace(VISUAL_E_ONLY_RE, '$1\u1031');

  // 4. Reorder remaining stray visual medial ra glyphs
  text = text.replace(new RegExp(`[${ZAWGYI_RA_CLASS}]`, 'g'), MEDIAL_RA_PLACEHOLDER);

  // 5. Single-pass code-point mapping (no overlapping double-conversion)
  text = text.replace(SINGLE_PASS_MAP_RE, (ch) => ZAWGYI_CHAR_MAP[ch] ?? ch);

  // 6. Restore placeholders to final Unicode sequences
  text = text
    .replaceAll(MEDIAL_RA_PLACEHOLDER, '\u103C')
    .replaceAll(KINZI_PLACEHOLDER, '\u1004\u103A\u1039');

  return text;
}
