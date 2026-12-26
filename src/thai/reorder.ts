/**
 * Thai Unicode combining mark and Sara Am (ำ) normalization.
 *
 * Handles common real-world Thai typing and copy-paste anomalies while leaving
 * Latin/English loanwords, digits, and non-Thai text completely untouched:
 * - Double Sara E (เเ -> แ)
 * - Decomposed Sara Am: Nikhahit (U+0E4D) + Sara Aa (U+0E32) -> Sara Am (U+0E33)
 * - Tone mark misplaced around Sara Am (ำ + tone, ํ + tone + า, tone + ํ + า -> tone + ำ)
 * - Tone mark before upper/lower vowel (e.g. ท่ี -> ที่, กู้ -> กู้)
 * - Duplicate consecutive tone marks or upper/lower vowels
 */

const DOUBLE_SARA_E_RE = /\u0E40\u0E40/g;

// Decomposed Sara Am with tone mark in between: ํ + tone + า -> tone + ำ
const NIKHAHIT_TONE_AA_RE = /\u0E4D([\u0E48-\u0E4B])\u0E32/g;

// Decomposed Sara Am with tone mark before: tone + ํ + า -> tone + ำ
const TONE_NIKHAHIT_AA_RE = /([\u0E48-\u0E4B])\u0E4D\u0E32/g;

// Plain decomposed Sara Am: ํ + า -> ำ
const NIKHAHIT_AA_RE = /\u0E4D\u0E32/g;

// Sara Am followed by tone mark: ำ + tone -> tone + ำ
const SARA_AM_TONE_RE = /\u0E33([\u0E48-\u0E4B])/g;

// Tone mark before upper/lower vowel: tone + vowel -> vowel + tone
const TONE_BEFORE_VOWEL_RE = /([\u0E48-\u0E4B])([\u0E31\u0E34-\u0E3A])/g;

// Duplicate consecutive identical tone marks or upper/lower vowels
const DUPLICATE_THAI_MARK_RE = /([\u0E31\u0E34-\u0E3A\u0E47-\u0E4E])\1+/g;

/**
 * Reorders Thai tone marks, upper/lower vowels, and Sara Am (ำ) into canonical
 * Unicode order while preserving English loanwords and non-Thai text.
 */
export function reorderThaiMarks(input: string): string {
  let text = input;

  // 1. Fix double Sara E typo (เเ -> แ)
  text = text.replace(DOUBLE_SARA_E_RE, '\u0E41');

  // 2. Deduplicate repeated marks before reordering so tone+tone+vowel collapses cleanly
  text = text.replace(DUPLICATE_THAI_MARK_RE, '$1');

  // 3. Normalize Sara Am and Nikhahit + Sara Aa combinations
  text = text
    .replace(NIKHAHIT_TONE_AA_RE, '$1\u0E33')
    .replace(TONE_NIKHAHIT_AA_RE, '$1\u0E33')
    .replace(NIKHAHIT_AA_RE, '\u0E33')
    .replace(SARA_AM_TONE_RE, '$1\u0E33');

  // 4. Fix tone mark placed before upper/lower vowel (e.g. ท่ี -> ที่)
  text = text.replace(TONE_BEFORE_VOWEL_RE, '$2$1');

  // 5. Final deduplication pass after reordering
  text = text.replace(DUPLICATE_THAI_MARK_RE, '$1');

  return text;
}
