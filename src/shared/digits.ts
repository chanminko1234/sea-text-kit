import type { ConvertDigitsOptions, DigitScript } from '../types.js';

const ZERO_CODE_POINTS: Record<DigitScript, number> = {
  ascii: 0x0030,   // '0' (U+0030–U+0039)
  myanmar: 0x1040, // '၀' (U+1040–U+1049)
  thai: 0x0e50,    // '๐' (U+0E50–U+0E59)
};

function resolveSourceScripts(
  from: ConvertDigitsOptions['from'],
): ReadonlySet<DigitScript> {
  if (!from || from === 'all') {
    return new Set<DigitScript>(['ascii', 'myanmar', 'thai']);
  }
  if (typeof from === 'string') {
    return new Set<DigitScript>([from]);
  }
  return new Set<DigitScript>(from);
}

/**
 * Converts digits across Myanmar (၀-၉), Thai (๐-๙), and ASCII (0-9).
 * Leaves all non-digit characters untouched.
 */
export function convertDigits(
  input: string,
  options: ConvertDigitsOptions = {},
): string {
  const target: DigitScript = options.to ?? 'ascii';
  const sources = resolveSourceScripts(options.from);
  const targetZero = ZERO_CODE_POINTS[target];

  let out = '';
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    let digit = -1;

    if (sources.has('ascii') && code >= 0x0030 && code <= 0x0039) {
      digit = code - 0x0030;
    } else if (sources.has('myanmar') && code >= 0x1040 && code <= 0x1049) {
      digit = code - 0x1040;
    } else if (sources.has('thai') && code >= 0x0e50 && code <= 0x0e59) {
      digit = code - 0x0e50;
    }

    out += digit >= 0 ? String.fromCharCode(targetZero + digit) : input[i]!;
  }

  return out;
}
