/**
 * Non-fatal warning codes emitted during detection or normalization.
 */
export type WarningCode =
  | 'MIXED_MYANMAR_ENCODING'
  | 'LOW_CONFIDENCE_ENCODING'
  | 'AMBIGUOUS_MYANMAR_TEXT'
  | 'FALLBACK_THAI_SEGMENTER';

/**
 * Structured non-fatal warning emitted by detection or normalization functions.
 */
export interface NormalizationWarning {
  code: WarningCode;
  message: string;
}

/**
 * Classification result for Myanmar text encoding.
 */
export type MyanmarEncoding = 'unicode' | 'zawgyi' | 'mixed' | 'neutral';

/**
 * Detailed result of Myanmar encoding detection.
 */
export interface MyanmarDetectionResult {
  encoding: MyanmarEncoding;
  /**
   * Confidence score in the range [0, 1].
   */
  confidence: number;
  /**
   * Raw heuristic scores for Unicode and Zawgyi signals.
   */
  scores: {
    unicode: number;
    zawgyi: number;
  };
  /**
   * Non-fatal warnings (e.g. mixed encoding or low confidence).
   */
  warnings: NormalizationWarning[];
}

/**
 * Options for stripping invisible characters.
 */
export interface StripInvisibleOptions {
  /**
   * How to handle non-breaking spaces (U+00A0):
   * - 'keep': leave U+00A0 unchanged (default)
   * - 'space': replace U+00A0 with a regular ASCII space (U+0020)
   * - 'strip': remove U+00A0 completely
   */
  nbsp?: 'keep' | 'space' | 'strip';
  /**
   * Whether to also strip Zero-Width Joiner (U+200D).
   * Defaults to false to avoid breaking intentional join sequences.
   */
  stripZwj?: boolean;
  /**
   * Whether to strip Soft Hyphen (U+00AD) and Word Joiner (U+2060).
   * Defaults to true.
   */
  stripFormatting?: boolean;
}

/**
 * Supported numeral scripts for digit conversion.
 */
export type DigitScript = 'ascii' | 'myanmar' | 'thai';

/**
 * Options for converting digits between ASCII, Myanmar, and Thai scripts.
 */
export interface ConvertDigitsOptions {
  /**
   * Target numeral script. Defaults to 'ascii'.
   */
  to?: DigitScript;
  /**
   * Source scripts to convert from. Defaults to 'all'.
   */
  from?: 'all' | DigitScript | readonly DigitScript[];
}

/**
 * Options for normalizing Buddhist Era (BE / พ.ศ.) dates to Gregorian (CE / ค.ศ.).
 */
export interface EraDateOptions {
  /**
   * Minimum 4-digit year treated as Buddhist Era. Defaults to 2400 (1857 CE).
   */
  minBuddhistYear?: number;
  /**
   * Maximum 4-digit year treated as Buddhist Era. Defaults to 2700 (2157 CE).
   */
  maxBuddhistYear?: number;
  /**
   * Preserve ISO-8601 style YYYY-MM-DD dates unchanged. Defaults to true.
   */
  preserveIsoDates?: boolean;
  /**
   * How to handle explicit era prefixes like "พ.ศ." or "BE" / "B.E.":
   * - 'convert': พ.ศ. -> ค.ศ., BE -> CE, B.E. -> C.E. (default)
   * - 'strip': remove the era prefix
   * - 'keep': keep the original prefix
   */
  eraMarkerStyle?: 'convert' | 'strip' | 'keep';
  /**
   * Output numeral script for converted years:
   * - 'preserve': match the script of the input year digits (default)
   * - 'ascii': always output ASCII 0-9 digits
   */
  outputDigits?: 'preserve' | 'ascii';
}

/**
 * Options for Myanmar text normalization.
 */
export interface MyanmarNormalizeOptions {
  /**
   * Whether to strip invisible characters before normalization. Defaults to true.
   */
  stripInvisible?: boolean;
  /**
   * Options forwarded to stripInvisible().
   */
  invisibleOptions?: StripInvisibleOptions;
  /**
   * How to handle Zawgyi conversion:
   * - 'auto': convert when detected as 'zawgyi', and convert Zawgyi tokens when 'mixed' with a warning (default)
   * - 'always': force Zawgyi-to-Unicode conversion
   * - 'never': skip Zawgyi conversion (only reorder Unicode marks)
   */
  convertZawgyi?: 'auto' | 'always' | 'never';
  /**
   * Whether to reorder Myanmar Unicode combining marks to canonical order. Defaults to true.
   */
  reorderMarks?: boolean;
  /**
   * Optional target script for digit conversion (e.g. 'ascii'). Omit to leave digits unchanged.
   */
  digits?: DigitScript;
}

/**
 * Result of normalizing Myanmar text.
 */
export interface MyanmarNormalizeResult {
  text: string;
  encoding: MyanmarEncoding;
  confidence: number;
  convertedFromZawgyi: boolean;
  warnings: NormalizationWarning[];
}

/**
 * Options for Myanmar syllable segmentation.
 */
export interface MyanmarSegmentOptions {
  /**
   * Whether to normalize Myanmar text (invisible chars, Zawgyi, mark order) before segmenting.
   * Defaults to false so callers control preprocessing explicitly.
   */
  normalize?: boolean;
  /**
   * Whether to include whitespace tokens in the output array. Defaults to false.
   */
  includeWhitespace?: boolean;
  /**
   * Whether to include non-Myanmar tokens (Latin words, digits, punctuation). Defaults to true.
   */
  includeNonMyanmar?: boolean;
}

/**
 * Options for Thai text normalization.
 */
export interface ThaiNormalizeOptions {
  /**
   * Whether to strip invisible characters before normalization. Defaults to true.
   */
  stripInvisible?: boolean;
  /**
   * Options forwarded to stripInvisible().
   */
  invisibleOptions?: StripInvisibleOptions;
  /**
   * Whether to reorder Thai tone marks, vowels, and Sara Am (ำ). Defaults to true.
   */
  reorderMarks?: boolean;
  /**
   * Optional target script for digit conversion (e.g. 'ascii'). Omit to leave digits unchanged.
   */
  digits?: DigitScript;
  /**
   * Whether to convert Buddhist Era dates to Gregorian dates. Defaults to false.
   */
  normalizeEraDates?: boolean;
  /**
   * Options forwarded to normalizeEraDates() when enabled.
   */
  eraDateOptions?: EraDateOptions;
}

/**
 * Result of normalizing Thai text.
 */
export interface ThaiNormalizeResult {
  text: string;
  warnings: NormalizationWarning[];
}

/**
 * Options for Thai segmentation.
 */
export interface ThaiSegmentOptions {
  /**
   * Segmentation granularity:
   * - 'word': uses Intl.Segmenter('th', { granularity: 'word' }) with a cluster fallback (default)
   * - 'cluster': uses zero-dependency Thai orthographic cluster segmentation
   */
  mode?: 'word' | 'cluster';
  /**
   * Whether to normalize Thai text before segmenting. Defaults to false.
   */
  normalize?: boolean;
  /**
   * Whether to include whitespace tokens in the output array. Defaults to false.
   */
  includeWhitespace?: boolean;
  /**
   * Whether to include punctuation tokens in the output array. Defaults to true.
   */
  includePunctuation?: boolean;
}

/**
 * Options for search query normalization.
 */
export interface SearchNormalizeOptions {
  /**
   * Target script for digits. Defaults to 'ascii'. Set to false to keep original digits.
   */
  digits?: DigitScript | false;
  /**
   * Whether to lowercase Latin/cased characters. Defaults to true.
   */
  lowercase?: boolean;
  /**
   * Whether to collapse consecutive whitespace to a single space and trim ends. Defaults to true.
   */
  collapseWhitespace?: boolean;
  /**
   * Whether to normalize Buddhist Era dates to Gregorian. Defaults to false.
   */
  normalizeEraDates?: boolean;
  /**
   * Options forwarded to normalizeEraDates() when enabled.
   */
  eraDateOptions?: EraDateOptions;
  /**
   * How to handle Myanmar Zawgyi conversion. Defaults to 'auto'.
   */
  convertZawgyi?: 'auto' | 'always' | 'never';
}

/**
 * Result of search query normalization.
 */
export interface SearchNormalizeResult {
  text: string;
  myanmarEncoding: MyanmarEncoding;
  warnings: NormalizationWarning[];
}
