import {
  convertDigits,
  normalizeEraDates,
  normalizeForSearch,
  normalizeMyanmar,
  normalizeThai,
  segmentMyanmarSyllables,
  segmentThai,
} from '../dist/index.js';

// 1. Myanmar normalization: Zawgyi + ZWSP -> Unicode + metadata, plus mixed-encoding warning
const mmZawgyiInput = '\uFEFFမဂ\u1064\u200Bလာပါ ရန\u1039ကုန\u1039';
const mmZawgyiResult = normalizeMyanmar(mmZawgyiInput);

const mmMixedInput = 'ရန်ကုန် မဂ\u1064လာပါ';
const mmMixedResult = normalizeMyanmar(mmMixedInput);

// 2. Myanmar syllable segmentation (keeps kinzi, stacked consonants, and asat attached)
const mmSegInput = 'မင်္ဂလာပါ တက္ကသိုလ် ရန်ကုန်';
const mmSegResult = segmentMyanmarSyllables(mmSegInput);
const hasOrphanMarks = mmSegResult.some(
  (t) => /^\u1004\u103A\u1039$/.test(t) || /^\u1039|\u1039$/.test(t) || /^\u103A/.test(t),
);

// 3. Thai normalization & segmentation: Sara Am / tone-mark NFC parity + English loanwords intact
const thInput = 'สั่ง iPhone 16 Pro น\u0E4D\u0E49\u0E32หนักเบา ท\u0E48\u0E35 Apple Store';
const thNorm = normalizeThai(thInput);
const thNfcParity = thNorm.text === thNorm.text.normalize('NFC');
const thTokens = segmentThai(thNorm.text);

// 4. Digits & Buddhist Era dates preserving ISO dates, phones, SKUs, and IDs
const digitsInput = '၂၀၂၆ / ๒๕๖๙';
const digitsOutput = convertDigits(digitsInput, { to: 'ascii' });

const eraInput =
  'วันที่ 15/03/2568 (พ.ศ. ๒๕๖๘) โทร 081-2568-9999 SKU-2568-01 ID: INV-2568 ISO: 2025-03-15';
const eraOutput = normalizeEraDates(eraInput);

// 5. Search query normalization parity across copy-pasted zero-width characters
const queryA = '\uFEFFရန်\u200Bကုန်\u200C\u00A0၂၀၂၆';
const queryB = 'ရန်ကုန် 2026';
const searchA = normalizeForSearch(queryA);
const searchB = normalizeForSearch(queryB);

const thaiQueryA = 'น\u0E4D\u0E49\u0E32\u200Bดื่ม\u00A0๒๕๐\u200Cml';
const thaiQueryB = 'น้ำดื่ม 250ml';
const thaiSearchA = normalizeForSearch(thaiQueryA);
const thaiSearchB = normalizeForSearch(thaiQueryB);

console.log(
  JSON.stringify(
    {
      myanmarZawgyi: {
        input: mmZawgyiInput,
        output: mmZawgyiResult.text,
        encoding: mmZawgyiResult.encoding,
        confidence: mmZawgyiResult.confidence,
        convertedFromZawgyi: mmZawgyiResult.convertedFromZawgyi,
        warnings: mmZawgyiResult.warnings,
      },
      myanmarMixed: {
        input: mmMixedInput,
        output: mmMixedResult.text,
        encoding: mmMixedResult.encoding,
        warnings: mmMixedResult.warnings.map((w) => w.code),
      },
      myanmarSegmentation: {
        input: mmSegInput,
        tokens: mmSegResult,
        hasOrphanMarks,
      },
      thai: {
        input: thInput,
        normalized: thNorm.text,
        nfcParity: thNfcParity,
        tokens: thTokens,
      },
      digitsAndDates: {
        digitsInput,
        digitsOutput,
        eraInput,
        eraOutput,
      },
      searchParity: {
        myanmar: {
          a: searchA.text,
          b: searchB.text,
          equal: searchA.text === searchB.text,
        },
        thai: {
          a: thaiSearchA.text,
          b: thaiSearchB.text,
          equal: thaiSearchA.text === thaiSearchB.text,
        },
      },
    },
    null,
    2,
  ),
);
