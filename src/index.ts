// Types
export type {
  ConvertDigitsOptions,
  DigitScript,
  EraDateOptions,
  MyanmarDetectionResult,
  MyanmarEncoding,
  MyanmarNormalizeOptions,
  MyanmarNormalizeResult,
  MyanmarSegmentOptions,
  NormalizationWarning,
  SearchNormalizeOptions,
  SearchNormalizeResult,
  StripInvisibleOptions,
  ThaiNormalizeOptions,
  ThaiNormalizeResult,
  ThaiSegmentOptions,
  WarningCode,
} from './types.js';

// Shared utilities
export { stripInvisible } from './shared/invisible.js';
export { convertDigits } from './shared/digits.js';
export {
  BUDDHIST_ERA_OFFSET,
  buddhistYearToGregorian,
  gregorianYearToBuddhist,
  normalizeEraDates,
} from './shared/dates.js';

// Myanmar utilities
export { detectMyanmarEncoding } from './myanmar/detect.js';
export { zawgyiToUnicode } from './myanmar/zawgyi-map.js';
export { reorderMyanmarMarks } from './myanmar/reorder.js';
export { segmentMyanmarSyllables } from './myanmar/segment.js';
export { normalizeMyanmar } from './myanmar/normalize.js';

// Thai utilities
export { reorderThaiMarks } from './thai/reorder.js';
export { segmentThai } from './thai/segment.js';
export { normalizeThai } from './thai/normalize.js';

// Search utilities
export { normalizeForSearch } from './search/normalize-query.js';
