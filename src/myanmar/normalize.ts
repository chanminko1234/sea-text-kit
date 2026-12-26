import type {
  MyanmarNormalizeOptions,
  MyanmarNormalizeResult,
} from '../types.js';
import { convertDigits } from '../shared/digits.js';
import { stripInvisible } from '../shared/invisible.js';
import { detectMyanmarEncoding } from './detect.js';
import { reorderMyanmarMarks } from './reorder.js';
import { zawgyiToUnicode } from './zawgyi-map.js';

/**
 * Normalizes Myanmar text:
 * 1. Strips invisible characters (unless disabled).
 * 2. Detects Myanmar encoding ('unicode' | 'zawgyi' | 'mixed' | 'neutral').
 * 3. Converts Zawgyi to Unicode automatically (or per-token when 'mixed', emitting a warning without truncating text).
 * 4. Reorders Myanmar Unicode marks into canonical storage order.
 * 5. Optionally converts digits to the requested script.
 */
export function normalizeMyanmar(
  input: string,
  options: MyanmarNormalizeOptions = {},
): MyanmarNormalizeResult {
  const {
    stripInvisible: shouldStripInvisible = true,
    invisibleOptions,
    convertZawgyi = 'auto',
    reorderMarks = true,
    digits,
  } = options;

  let text = shouldStripInvisible
    ? stripInvisible(input, invisibleOptions)
    : input;

  const detection = detectMyanmarEncoding(text);
  const warnings = [...detection.warnings];
  let convertedFromZawgyi = false;

  if (convertZawgyi === 'always') {
    text = zawgyiToUnicode(text);
    convertedFromZawgyi = true;
  } else if (convertZawgyi === 'auto') {
    if (detection.encoding === 'zawgyi') {
      text = zawgyiToUnicode(text);
      convertedFromZawgyi = true;
    } else if (detection.encoding === 'mixed') {
      // Convert only segments that individually detect as Zawgyi; never truncate or drop text.
      const parts = text.split(/(\s+)/);
      text = parts
        .map((part) => {
          if (part.trim().length === 0) {
            return part;
          }
          const partDetection = detectMyanmarEncoding(part);
          if (partDetection.encoding === 'zawgyi') {
            convertedFromZawgyi = true;
            return zawgyiToUnicode(part);
          }
          return part;
        })
        .join('');
    }
  }

  if (reorderMarks) {
    text = reorderMyanmarMarks(text);
  }

  if (digits) {
    text = convertDigits(text, { to: digits });
  }

  return {
    text,
    encoding: detection.encoding,
    confidence: detection.confidence,
    convertedFromZawgyi,
    warnings,
  };
}
