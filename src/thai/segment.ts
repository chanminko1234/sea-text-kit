import type { ThaiSegmentOptions } from '../types.js';
import { normalizeThai } from './normalize.js';

const WHITESPACE_RE = /^\s+$/;
const PUNCTUATION_RE = /^[\p{P}\p{S}]+$/u;

/**
 * Zero-dependency Thai orthographic cluster regex (fallback when Intl.Segmenter
 * is unavailable or when mode: 'cluster' is requested).
 *
 * Groups:
 * - Optional leading vowel (เ แ โ ใ ไ) + Thai consonant + combining vowels/tones + optional ะ/า/ำ
 * - Thai digits (๐-๙)
 * - Whitespace runs
 * - Non-Thai words (e.g. English loanwords, ASCII digits)
 * - Punctuation / symbols
 */
const THAI_CLUSTER_RE = new RegExp(
  [
    '[\\u0E40-\\u0E44]?[\\u0E01-\\u0E2E][\\u0E31\\u0E34-\\u0E3A\\u0E47-\\u0E4E]*[\\u0E30\\u0E32\\u0E33]?',
    '[\\u0E50-\\u0E59]+',
    '[\\u0E2F\\u0E46\\u0E4F\\u0E5A\\u0E5B]',
    '\\s+',
    '[A-Za-z0-9]+(?:[._\'-][A-Za-z0-9]+)*',
    '[\\p{L}\\p{N}]+',
    '[^\\s\\u0E00-\\u0E7F\\p{L}\\p{N}]',
  ].join('|'),
  'gu',
);

function filterTokens(
  rawTokens: Iterable<string>,
  includeWhitespace: boolean,
  includePunctuation: boolean,
): string[] {
  const result: string[] = [];
  for (const token of rawTokens) {
    if (token.length === 0) continue;
    if (WHITESPACE_RE.test(token)) {
      if (includeWhitespace) {
        result.push(token);
      }
      continue;
    }
    if (!includePunctuation && PUNCTUATION_RE.test(token)) {
      continue;
    }
    result.push(token);
  }
  return result;
}

/**
 * Segments Thai text into words (via `Intl.Segmenter('th', { granularity: 'word' })`)
 * or orthographic clusters (zero-dependency fallback), preserving English loanwords.
 */
export function segmentThai(
  input: string,
  options: ThaiSegmentOptions = {},
): string[] {
  const {
    mode = 'word',
    normalize = false,
    includeWhitespace = false,
    includePunctuation = true,
  } = options;

  const text = normalize ? normalizeThai(input).text : input;
  if (text.length === 0) {
    return [];
  }

  if (
    mode === 'word' &&
    typeof Intl !== 'undefined' &&
    typeof Intl.Segmenter === 'function'
  ) {
    const segmenter = new Intl.Segmenter('th', { granularity: 'word' });
    const segments: string[] = [];
    for (const part of segmenter.segment(text)) {
      segments.push(part.segment);
    }
    return filterTokens(segments, includeWhitespace, includePunctuation);
  }

  const matches = text.match(THAI_CLUSTER_RE) ?? [];
  return filterTokens(matches, includeWhitespace, includePunctuation);
}
