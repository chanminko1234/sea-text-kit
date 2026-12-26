import type { StripInvisibleOptions } from '../types.js';

/**
 * Core invisible characters commonly injected by copy-paste, PDFs, or web editors:
 * - U+200B Zero-Width Space (ZWSP)
 * - U+200C Zero-Width Non-Joiner (ZWNJ)
 * - U+FEFF Byte Order Mark / Zero-Width No-Break Space (BOM)
 */
const CORE_INVISIBLE_RE = /[\u200B\u200C\uFEFF]/g;

/**
 * Additional formatting invisible characters:
 * - U+00AD Soft Hyphen
 * - U+2060 Word Joiner
 */
const FORMATTING_INVISIBLE_RE = /[\u00AD\u2060]/g;

const ZWJ_RE = /\u200D/g;
const NBSP_RE = /\u00A0/g;

/**
 * Strips invisible characters (ZWSP, ZWNJ, BOM, and optionally formatting chars,
 * ZWJ, or NBSP) while preserving intentional ASCII spaces and newlines.
 */
export function stripInvisible(
  input: string,
  options: StripInvisibleOptions = {},
): string {
  const {
    nbsp = 'keep',
    stripZwj = false,
    stripFormatting = true,
  } = options;

  let result = input.replace(CORE_INVISIBLE_RE, '');

  if (stripFormatting) {
    result = result.replace(FORMATTING_INVISIBLE_RE, '');
  }

  if (stripZwj) {
    result = result.replace(ZWJ_RE, '');
  }

  if (nbsp === 'space') {
    result = result.replace(NBSP_RE, ' ');
  } else if (nbsp === 'strip') {
    result = result.replace(NBSP_RE, '');
  }

  return result;
}
