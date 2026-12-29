# @chanminko/sea-text-kit

[![CI](https://github.com/chanminko1234/sea-text-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/chanminko1234/sea-text-kit/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/%40chanminko%2Fsea-text-kit.svg)](https://www.npmjs.com/package/@chanminko/sea-text-kit)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

Zero-dependency, ESM-first TypeScript library for normalizing and segmenting real-world **Myanmar** and **Thai** text.

Built for search indexing, form input cleanup, copy-paste sanitization, and display normalization without dragging in heavy native bindings or proprietary business logic.

## Features

- **Zero runtime dependencies** &mdash; works in Node.js (20+), browsers, Deno, Bun, and edge runtimes.
- **ESM-first with strict TypeScript types** (`dist/index.js`, `dist/index.d.ts`).
- **Myanmar text utilities**:
  - `detectMyanmarEncoding()` &mdash; classifies text as `'unicode' | 'zawgyi' | 'mixed' | 'neutral'` with confidence score and non-fatal warnings.
  - `zawgyiToUnicode()` &mdash; converts legacy Zawgyi-One text to standard Myanmar Unicode.
  - `reorderMyanmarMarks()` &mdash; fixes non-canonical vowel, medial, and tone mark sequences (e.g. `ုိ` -> `ို`, `့ု` -> `ု့`, `ှွ` -> `ွှ`).
  - `segmentMyanmarSyllables()` &mdash; breaks Myanmar text into syllables while keeping kinzi (`င်္` + base) and asat codas (`်`) attached.
  - `normalizeMyanmar()` &mdash; full pipeline with encoding detection, safe mixed-encoding handling (no silent truncation), and structured warnings.
- **Thai text utilities**:
  - `reorderThaiMarks()` &mdash; normalizes Sara Am (`ำ`), decomposed Nikhahit + Sara Aa (`ํ` + `า`), double Sara E (`เเ` -> `แ`), and inverted tone/vowel order while preserving English loanwords.
  - `segmentThai()` &mdash; word or cluster segmentation using `Intl.Segmenter` when available with a zero-dependency fallback.
  - `normalizeThai()` &mdash; full Thai cleanup pipeline with optional digit and Buddhist Era date normalization.
- **Shared Southeast Asian text utilities**:
  - `stripInvisible()` &mdash; removes zero-width spaces (`\u200B`), ZWNJ (`\u200C`), BOM (`\uFEFF`), and optionally converts NBSP (`\u00A0`) while keeping intentional spaces.
  - `convertDigits()` &mdash; converts between Myanmar (`၀-၉`), Thai (`๐-๙`), and ASCII (`0-9`) digits.
  - `buddhistYearToGregorian()` & `normalizeEraDates()` &mdash; converts Buddhist Era (BE / พ.ศ.) years using the 543-year offset while preserving ISO dates, phone numbers, and IDs by default.
- **Search query normalization**:
  - `normalizeForSearch()` &mdash; script-aware normalization combining invisible character cleanup, Zawgyi/Unicode and Thai mark normalization, digit normalization, and whitespace folding for consistent search parity.

## Installation

```bash
pnpm add @chanminko/sea-text-kit
# or
npm install @chanminko/sea-text-kit
# or
yarn add @chanminko/sea-text-kit
```

## Quick Start

```ts
import {
  detectMyanmarEncoding,
  normalizeMyanmar,
  segmentMyanmarSyllables,
  normalizeThai,
  segmentThai,
  normalizeForSearch,
  convertDigits,
  normalizeEraDates,
} from '@chanminko/sea-text-kit';

// Myanmar encoding detection & normalization
const detection = detectMyanmarEncoding('မဂၤလာပါ');
// => { encoding: 'zawgyi', confidence: ..., warnings: [], ... }

const normalizedMm = normalizeMyanmar('မဂၤလာပါ');
// => { text: 'မင်္ဂလာပါ', encoding: 'zawgyi', convertedFromZawgyi: true, ... }

// Myanmar syllable segmentation (keeps kinzi & asat attached)
segmentMyanmarSyllables('မင်္ဂလာပါ');
// => ['မ', 'င်္ဂ', 'လာ', 'ပါ']

// Thai normalization & segmentation (preserves English loanwords)
normalizeThai('สั่ง iPhone 16 Pro นํา้หนักเบา ท่ี Apple Store').text;
// => 'สั่ง iPhone 16 Pro น้ำหนักเบา ที่ Apple Store'

segmentThai('สั่ง iPhone 16 ที่ Apple Store');
// => ['สั่ง', 'iPhone', '16', 'ที่', 'Apple', 'Store']

// Buddhist Era dates (preserves ISO dates, phone numbers, and IDs)
normalizeEraDates('วันที่ 15/03/2568 โทร 081-2568-9999 (ISO: 2025-03-15)');
// => 'วันที่ 15/03/2025 โทร 081-2568-9999 (ISO: 2025-03-15)'

// Digit conversion
convertDigits('၂၀၂၆ / ๒๕๖๙', { to: 'ascii' });
// => '2026 / 2569'

// Search parity across zero-width chars, Zawgyi/Unicode, and mistyped marks
normalizeForSearch('ရန်\u200Bကုန် ၂၀၂၆').text === normalizeForSearch('ရန်ကုန် 2026').text;
// => true
```

## Examples (Verified Output)

All outputs below were executed directly against the built `dist/index.js` via `node examples/basic.mjs`:

| Scenario | Before (Input) | After (Verified Output) | Notes / Metadata |
| --- | --- | --- | --- |
| **Myanmar Zawgyi + ZWSP** | `"\uFEFFမဂ\u1064\u200Bလာပါ ရန\u1039ကုန\u1039"` | `"မင်္ဂလာပါ ရန်ကုန်"` | `encoding: "zawgyi"`, `confidence: 1`, `convertedFromZawgyi: true`, `warnings: []` |
| **Myanmar Mixed Encoding** | `"ရန်ကုန် မဂ\u1064လာပါ"` | `"ရန်ကုန် မင်္ဂလာပါ"` | `encoding: "mixed"`, `warnings: ["MIXED_MYANMAR_ENCODING"]` (no truncation) |
| **Myanmar Syllable Break** | `"မင်္ဂလာပါ တက္ကသိုလ် ရန်ကုန်"` | `["မ", "င်္ဂ", "လာ", "ပါ", "တ", "က္က", "သိုလ်", "ရန်", "ကုန်"]` | Zero orphan kinzi, virama, or asat tokens |
| **Thai Normalize & Segment** | `"สั่ง iPhone 16 Pro น\u0E4D\u0E49\u0E32หนักเบา ท\u0E48\u0E35 Apple Store"` | `"สั่ง iPhone 16 Pro น้ำหนักเบา ที่ Apple Store"` | NFC parity (`true`); tokens: `["สั่ง", "iPhone", "16", "Pro", "น้ำ", "หนัก", "เบา", "ที่", "Apple", "Store"]` |
| **Digits Conversion** | `"၂၀၂၆ / ๒๕๖๙"` | `"2026 / 2569"` | Myanmar & Thai digits -> ASCII |
| **Buddhist Era Dates** | `"วันที่ 15/03/2568 (พ.ศ. ๒๕๖๘) โทร 081-2568-9999 SKU-2568-01 ID: INV-2568 ISO: 2025-03-15"` | `"วันที่ 15/03/2025 (ค.ศ. ๒๐๒๕) โทร 081-2568-9999 SKU-2568-01 ID: INV-2568 ISO: 2025-03-15"` | Preserves phone, SKU, ID, and ISO date |
| **Search Parity (Myanmar)** | `"\uFEFFရန်\u200Bကုန်\u200C\u00A0၂၀၂၆"` vs `"ရန်ကုန် 2026"` | `"ရန်ကုန် 2026"` === `"ရန်ကုန် 2026"` | `true` |
| **Search Parity (Thai)** | `"น\u0E4D\u0E49\u0E32\u200Bดื่ม\u00A0๒๕๐\u200Cml"` vs `"น้ำดื่ม 250ml"` | `"น้ำดื่ม 250ml"` === `"น้ำดื่ม 250ml"` | `true` |

Copy-pasteable ESM example:

```js
import {
  normalizeMyanmar,
  segmentMyanmarSyllables,
  normalizeThai,
  normalizeEraDates,
  normalizeForSearch,
} from '@chanminko/sea-text-kit';

console.log(normalizeMyanmar('\uFEFFမဂ\u1064\u200Bလာပါ ရန\u1039ကုန\u1039').text);
// "မင်္ဂလာပါ ရန်ကုန်"

console.log(segmentMyanmarSyllables('မင်္ဂလာပါ တက္ကသိုလ် ရန်ကုန်'));
// ["မ", "င်္ဂ", "လာ", "ပါ", "တ", "က္က", "သိုလ်", "ရန်", "ကုန်"]

console.log(normalizeThai('สั่ง iPhone 16 Pro น\u0E4D\u0E49\u0E32หนักเบา ท\u0E48\u0E35 Apple Store').text);
// "สั่ง iPhone 16 Pro น้ำหนักเบา ที่ Apple Store"

console.log(normalizeEraDates('วันที่ 15/03/2568 โทร 081-2568-9999 ISO: 2025-03-15'));
// "วันที่ 15/03/2025 โทร 081-2568-9999 ISO: 2025-03-15"

console.log(
  normalizeForSearch('\uFEFFရန်\u200Bကုန်\u200C\u00A0၂၀၂၆').text ===
    normalizeForSearch('ရန်ကုန် 2026').text,
);
// true
```

Run the full runnable script locally after building:

```bash
npm run build && node examples/basic.mjs
```

## API Summary

All functions and TypeScript types are exported from the root entrypoint (`@chanminko/sea-text-kit`):

| Module | Exports |
| --- | --- |
| **Myanmar** | `detectMyanmarEncoding`, `zawgyiToUnicode`, `reorderMyanmarMarks`, `segmentMyanmarSyllables`, `normalizeMyanmar` |
| **Thai** | `reorderThaiMarks`, `segmentThai`, `normalizeThai` |
| **Shared** | `stripInvisible`, `convertDigits`, `BUDDHIST_ERA_OFFSET`, `buddhistYearToGregorian`, `gregorianYearToBuddhist`, `normalizeEraDates` |
| **Search** | `normalizeForSearch` |

## Development

```bash
pnpm install
pnpm run typecheck
pnpm run build
pnpm test
```

## Scope & Boundaries

`@chanminko/sea-text-kit` focuses strictly on general-purpose, open-source text normalization and segmentation for Myanmar and Thai scripts. It intentionally excludes OCR engines, payment-slip parsers, and application-specific business logic.

## License

[MIT](./LICENSE)
