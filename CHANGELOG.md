# Changelog

All notable changes to `@chanminko/sea-text-kit` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-12-27

### Added
- Initial ESM-first, zero-dependency TypeScript scaffold with strict compiler settings.
- Shared utilities:
  - `stripInvisible()` for ZWSP, ZWNJ, BOM, and optional NBSP handling.
  - `convertDigits()` for Myanmar (`၀-၉`), Thai (`๐-๙`), and ASCII (`0-9`) digits.
  - `buddhistYearToGregorian()`, `gregorianYearToBuddhist()`, and `normalizeEraDates()` with 543-year offset and safe preservation of ISO dates, phone numbers, and IDs.
- Myanmar utilities:
  - `detectMyanmarEncoding()` with `'unicode' | 'zawgyi' | 'mixed' | 'neutral'` classification, confidence score, and warnings.
  - `zawgyiToUnicode()` conversion map and visual-to-logical reordering.
  - `reorderMyanmarMarks()` for canonical Myanmar Unicode mark ordering.
  - `segmentMyanmarSyllables()` preserving kinzi and asat-bearing codas.
  - `normalizeMyanmar()` full pipeline with mixed-encoding warning handling.
- Thai utilities:
  - `reorderThaiMarks()` for Sara Am (`ำ`), tone marks, and vowel order while preserving English loanwords.
  - `segmentThai()` using `Intl.Segmenter` with a zero-dependency cluster fallback.
  - `normalizeThai()` full pipeline.
- Search utility:
  - `normalizeForSearch()` combining script-aware normalization, digit conversion, and invisible character cleanup.
- Fixture-driven Node test suites and GitHub Actions CI workflow.
