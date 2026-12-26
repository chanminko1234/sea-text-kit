import type { ThaiNormalizeOptions, ThaiNormalizeResult } from '../types.js';
import { normalizeEraDates } from '../shared/dates.js';
import { convertDigits } from '../shared/digits.js';
import { stripInvisible } from '../shared/invisible.js';
import { reorderThaiMarks } from './reorder.js';

/**
 * Normalizes Thai text:
 * 1. Strips invisible characters (unless disabled).
 * 2. Reorders Thai tone marks, vowels, and Sara Am (ำ) while preserving English loanwords.
 * 3. Optionally normalizes Buddhist Era dates to Gregorian dates.
 * 4. Optionally converts digits to the requested script.
 */
export function normalizeThai(
  input: string,
  options: ThaiNormalizeOptions = {},
): ThaiNormalizeResult {
  const {
    stripInvisible: shouldStripInvisible = true,
    invisibleOptions,
    reorderMarks = true,
    digits,
    normalizeEraDates: shouldNormalizeEraDates = false,
    eraDateOptions,
  } = options;

  let text = shouldStripInvisible
    ? stripInvisible(input, invisibleOptions)
    : input;

  if (reorderMarks) {
    text = reorderThaiMarks(text);
  }

  if (shouldNormalizeEraDates) {
    text = normalizeEraDates(text, eraDateOptions);
  }

  if (digits) {
    text = convertDigits(text, { to: digits });
  }

  return {
    text,
    warnings: [],
  };
}
