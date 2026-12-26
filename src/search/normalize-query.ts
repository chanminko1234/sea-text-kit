import type {
  MyanmarEncoding,
  NormalizationWarning,
  SearchNormalizeOptions,
  SearchNormalizeResult,
} from '../types.js';
import { normalizeEraDates } from '../shared/dates.js';
import { convertDigits } from '../shared/digits.js';
import { stripInvisible } from '../shared/invisible.js';
import { normalizeMyanmar } from '../myanmar/normalize.js';
import { reorderThaiMarks } from '../thai/reorder.js';

const MYANMAR_SCRIPT_RE = /[\u1000-\u109F]/;
const THAI_SCRIPT_RE = /[\u0E00-\u0E7F]/;

/**
 * Normalizes a real-world search query or indexable text field across Myanmar,
 * Thai, and Latin scripts so copy-pasted invisible characters, Zawgyi/Unicode
 * differences, mistyped marks, and localized digits produce identical keys.
 */
export function normalizeForSearch(
  input: string,
  options: SearchNormalizeOptions = {},
): SearchNormalizeResult {
  const {
    digits = 'ascii',
    lowercase = true,
    collapseWhitespace = true,
    normalizeEraDates: shouldNormalizeEraDates = false,
    eraDateOptions,
    convertZawgyi = 'auto',
  } = options;

  const warnings: NormalizationWarning[] = [];
  let myanmarEncoding: MyanmarEncoding = 'neutral';

  // 1. Strip invisible characters and normalize NBSP to regular space
  let text = stripInvisible(input, {
    nbsp: 'space',
    stripFormatting: true,
  });

  // 2. Script-aware Myanmar normalization
  if (MYANMAR_SCRIPT_RE.test(text)) {
    const mm = normalizeMyanmar(text, {
      stripInvisible: false,
      convertZawgyi,
      reorderMarks: true,
    });
    text = mm.text;
    myanmarEncoding = mm.encoding;
    warnings.push(...mm.warnings);
  }

  // 3. Script-aware Thai normalization
  if (THAI_SCRIPT_RE.test(text)) {
    text = reorderThaiMarks(text);
  }

  // 4. Optional Buddhist Era date normalization
  if (shouldNormalizeEraDates) {
    text = normalizeEraDates(text, eraDateOptions);
  }

  // 5. Digit normalization (ASCII 0-9 by default)
  if (digits !== false) {
    text = convertDigits(text, { to: digits });
  }

  // 6. Case folding for Latin/cased characters
  if (lowercase) {
    text = text.toLowerCase();
  }

  // 7. Collapse whitespace runs and trim
  if (collapseWhitespace) {
    text = text.replace(/\s+/g, ' ').trim();
  }

  return {
    text,
    myanmarEncoding,
    warnings,
  };
}
