import type { DigitScript, EraDateOptions } from '../types.js';
import { convertDigits } from './digits.js';

/**
 * Standard offset between Buddhist Era (BE / พ.ศ.) and Gregorian Era (CE / ค.ศ.).
 */
export const BUDDHIST_ERA_OFFSET = 543;

const DIGIT_CHAR = '[0-9\\u0E50-\\u0E59\\u1040-\\u1049]';

/**
 * Thai full and abbreviated month names for contextual date matching.
 */
const THAI_MONTH_NAMES = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
  'ม\\.ค\\.?',
  'ก\\.พ\\.?',
  'มี\\.ค\\.?',
  'เม\\.ย\\.?',
  'พ\\.ค\\.?',
  'มิ\\.ย\\.?',
  'ก\\.ค\\.?',
  'ส\\.ค\\.?',
  'ก\\.ย\\.?',
  'ต\\.ค\\.?',
  'พ\\.ย\\.?',
  'ธ\\.ค\\.?',
].join('|');

const EXPLICIT_ERA_RE = new RegExp(
  `(?<![\\p{L}\\p{N}])(พ\\.ศ\\.|B\\.E\\.|BE)(\\s*)(${DIGIT_CHAR}{4})(?!${DIGIT_CHAR})`,
  'gu',
);

const THAI_MONTH_DATE_RE = new RegExp(
  `(?<!${DIGIT_CHAR})(${DIGIT_CHAR}{1,2})(\\s+)(${THAI_MONTH_NAMES})(\\s+)(${DIGIT_CHAR}{4})(?!${DIGIT_CHAR})`,
  'gu',
);

const NUMERIC_DMY_DATE_RE = new RegExp(
  `(?<![${DIGIT_CHAR.slice(1, -1)}/\\-.])(${DIGIT_CHAR}{1,2})([/\\-.])(${DIGIT_CHAR}{1,2})\\2(${DIGIT_CHAR}{4})(?![${DIGIT_CHAR.slice(1, -1)}/\\-.])`,
  'gu',
);

const ISO_DATE_RE = new RegExp(
  `(?<!${DIGIT_CHAR})(${DIGIT_CHAR}{4})-(${DIGIT_CHAR}{2})-(${DIGIT_CHAR}{2})(?!${DIGIT_CHAR})`,
  'gu',
);

function detectDigitScript(digits: string): DigitScript {
  const first = digits.charCodeAt(0);
  if (first >= 0x0e50 && first <= 0x0e59) return 'thai';
  if (first >= 0x1040 && first <= 0x1049) return 'myanmar';
  return 'ascii';
}

function formatYear(
  gregorianYear: number,
  originalDigits: string,
  outputDigits: 'preserve' | 'ascii',
): string {
  const ascii = String(gregorianYear).padStart(4, '0');
  if (outputDigits === 'ascii') {
    return ascii;
  }
  const script = detectDigitScript(originalDigits);
  return script === 'ascii' ? ascii : convertDigits(ascii, { to: script });
}

function parseDigits(raw: string): number {
  return Number.parseInt(convertDigits(raw, { to: 'ascii' }), 10);
}

function isInBeRange(year: number, min: number, max: number): boolean {
  return year >= min && year <= max;
}

/**
 * Converts a Buddhist Era year (e.g. 2568) to its Gregorian equivalent (2025).
 */
export function buddhistYearToGregorian(buddhistYear: number): number {
  if (!Number.isInteger(buddhistYear)) {
    throw new RangeError(
      `Expected an integer Buddhist Era year, received: ${buddhistYear}`,
    );
  }
  return buddhistYear - BUDDHIST_ERA_OFFSET;
}

/**
 * Converts a Gregorian year (e.g. 2025) to its Buddhist Era equivalent (2568).
 */
export function gregorianYearToBuddhist(gregorianYear: number): number {
  if (!Number.isInteger(gregorianYear)) {
    throw new RangeError(
      `Expected an integer Gregorian year, received: ${gregorianYear}`,
    );
  }
  return gregorianYear + BUDDHIST_ERA_OFFSET;
}

/**
 * Normalizes contextual Buddhist Era (BE / พ.ศ.) years in text to Gregorian years
 * using the 543-year offset.
 *
 * By default:
 * - Converts explicit era markers ("พ.ศ. 2568", "BE 2568", "B.E. 2568").
 * - Converts Thai month dates ("15 ม.ค. 2568", "15 มกราคม 2568").
 * - Converts valid DD/MM/YYYY, DD-MM-YYYY, DD.MM.YYYY dates where YYYY is in BE range.
 * - Preserves ISO dates ("2025-03-15", and even "2568-03-15" when preserveIsoDates is true).
 * - Preserves phone numbers ("081-2568-9999"), order IDs ("INV-2568"), and standalone 4-digit numbers.
 */
export function normalizeEraDates(
  input: string,
  options: EraDateOptions = {},
): string {
  const {
    minBuddhistYear = 2400,
    maxBuddhistYear = 2700,
    preserveIsoDates = true,
    eraMarkerStyle = 'convert',
    outputDigits = 'preserve',
  } = options;

  // Step 1: Explicit era markers (พ.ศ. 2568, BE 2568, B.E. 2568)
  let result = input.replace(
    EXPLICIT_ERA_RE,
    (match, marker: string, space: string, rawYear: string) => {
      const year = parseDigits(rawYear);
      if (!isInBeRange(year, minBuddhistYear, maxBuddhistYear)) {
        return match;
      }
      const formatted = formatYear(
        buddhistYearToGregorian(year),
        rawYear,
        outputDigits,
      );

      if (eraMarkerStyle === 'strip') {
        return formatted;
      }
      if (eraMarkerStyle === 'keep') {
        return `${marker}${space}${formatted}`;
      }

      const convertedMarker =
        marker === 'พ.ศ.'
          ? 'ค.ศ.'
          : marker === 'B.E.'
            ? 'C.E.'
            : 'CE';
      return `${convertedMarker}${space}${formatted}`;
    },
  );

  // Step 2: Thai month name dates (e.g. "15 ม.ค. 2568", "15 มกราคม 2568")
  result = result.replace(
    THAI_MONTH_DATE_RE,
    (
      match,
      rawDay: string,
      sp1: string,
      monthName: string,
      sp2: string,
      rawYear: string,
    ) => {
      const day = parseDigits(rawDay);
      const year = parseDigits(rawYear);
      if (day < 1 || day > 31 || !isInBeRange(year, minBuddhistYear, maxBuddhistYear)) {
        return match;
      }
      const formatted = formatYear(
        buddhistYearToGregorian(year),
        rawYear,
        outputDigits,
      );
      return `${rawDay}${sp1}${monthName}${sp2}${formatted}`;
    },
  );

  // Step 3: Numeric DD/MM/YYYY, DD-MM-YYYY, DD.MM.YYYY
  result = result.replace(
    NUMERIC_DMY_DATE_RE,
    (
      match,
      rawDay: string,
      sep: string,
      rawMonth: string,
      rawYear: string,
    ) => {
      const day = parseDigits(rawDay);
      const month = parseDigits(rawMonth);
      const year = parseDigits(rawYear);
      if (
        day < 1 ||
        day > 31 ||
        month < 1 ||
        month > 12 ||
        !isInBeRange(year, minBuddhistYear, maxBuddhistYear)
      ) {
        return match;
      }
      const formatted = formatYear(
        buddhistYearToGregorian(year),
        rawYear,
        outputDigits,
      );
      return `${rawDay}${sep}${rawMonth}${sep}${formatted}`;
    },
  );

  // Step 4: Optional ISO-8601 BE dates when caller explicitly sets preserveIsoDates: false
  if (!preserveIsoDates) {
    result = result.replace(
      ISO_DATE_RE,
      (match, rawYear: string, rawMonth: string, rawDay: string) => {
        const year = parseDigits(rawYear);
        const month = parseDigits(rawMonth);
        const day = parseDigits(rawDay);
        if (
          month < 1 ||
          month > 12 ||
          day < 1 ||
          day > 31 ||
          !isInBeRange(year, minBuddhistYear, maxBuddhistYear)
        ) {
          return match;
        }
        const formatted = formatYear(
          buddhistYearToGregorian(year),
          rawYear,
          outputDigits,
        );
        return `${formatted}-${rawMonth}-${rawDay}`;
      },
    );
  }

  return result;
}
