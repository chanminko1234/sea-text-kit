import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import {
  BUDDHIST_ERA_OFFSET,
  buddhistYearToGregorian,
  convertDigits,
  gregorianYearToBuddhist,
  normalizeEraDates,
  stripInvisible,
} from '../src/index.js';

interface ThaiFixture {
  eraDates: Array<{ name: string; input: string; expected: string }>;
}

const thaiFixture = JSON.parse(
  readFileSync(new URL('../../test/fixtures/thai.json', import.meta.url), 'utf8'),
) as ThaiFixture;

describe('stripInvisible()', () => {
  it('removes ZWSP, ZWNJ, BOM, and formatting chars while keeping intentional spaces', () => {
    const input = '\uFEFFHello\u200B \u200CWorld\u00AD\u2060  keep spaces';
    assert.equal(stripInvisible(input), 'Hello World  keep spaces');
  });

  it('supports optional NBSP handling', () => {
    const input = 'foo\u00A0bar';
    assert.equal(stripInvisible(input), 'foo\u00A0bar');
    assert.equal(stripInvisible(input, { nbsp: 'space' }), 'foo bar');
    assert.equal(stripInvisible(input, { nbsp: 'strip' }), 'foobar');
  });

  it('preserves ZWJ by default and strips it only when requested', () => {
    const input = 'a\u200Db';
    assert.equal(stripInvisible(input), 'a\u200Db');
    assert.equal(stripInvisible(input, { stripZwj: true }), 'ab');
  });
});

describe('convertDigits()', () => {
  it('converts Myanmar and Thai digits to ASCII without corrupting phone numbers or IDs', () => {
    assert.equal(convertDigits('၀၁၂၃၄၅၆၇၈၉'), '0123456789');
    assert.equal(convertDigits('๐๑๒๓๔๕๖๗๘๙'), '0123456789');
    assert.equal(convertDigits('Tel: +66 081-2568-9999 / ID-๒๕๖๘ / ၂၀၂၆'), 'Tel: +66 081-2568-9999 / ID-2568 / 2026');
  });

  it('converts ASCII digits to Myanmar or Thai scripts', () => {
    assert.equal(convertDigits('2026', { to: 'myanmar' }), '၂၀၂၆');
    assert.equal(convertDigits('2569', { to: 'thai' }), '๒๕๖๙');
  });

  it('respects source script filtering', () => {
    assert.equal(
      convertDigits('၂၀၂၆ / ๒๕๖๙', { from: 'myanmar', to: 'ascii' }),
      '2026 / ๒๕๖๙',
    );
  });
});

describe('Buddhist Era date utilities', () => {
  it('converts Buddhist Era and Gregorian years using 543 offset', () => {
    assert.equal(BUDDHIST_ERA_OFFSET, 543);
    assert.equal(buddhistYearToGregorian(2568), 2025);
    assert.equal(gregorianYearToBuddhist(2025), 2568);
    assert.throws(() => buddhistYearToGregorian(2568.5), RangeError);
  });

  it('normalizes contextual BE dates from fixtures while preserving ISO dates, phones, and IDs', () => {
    for (const tc of thaiFixture.eraDates) {
      assert.equal(normalizeEraDates(tc.input), tc.expected, tc.name);
    }
  });

  it('preserves ISO BE dates by default and converts them only when opted in', () => {
    assert.equal(normalizeEraDates('2568-03-15'), '2568-03-15');
    assert.equal(
      normalizeEraDates('2568-03-15', { preserveIsoDates: false }),
      '2025-03-15',
    );
    assert.equal(
      normalizeEraDates('Date 15-03-2568, phone 081-2568-9999, SKU-2568-01, ISO 2025-03-15'),
      'Date 15-03-2025, phone 081-2568-9999, SKU-2568-01, ISO 2025-03-15',
    );
  });

  it('supports eraMarkerStyle and outputDigits options', () => {
    assert.equal(
      normalizeEraDates('พ.ศ. ๒๕๖๘', { eraMarkerStyle: 'strip', outputDigits: 'ascii' }),
      '2025',
    );
    assert.equal(
      normalizeEraDates('B.E. 2568', { eraMarkerStyle: 'convert' }),
      'C.E. 2025',
    );
  });

  it('leaves Gregorian dates and empty strings untouched', () => {
    assert.equal(normalizeEraDates('15/03/2026 and 01/01/1999'), '15/03/2026 and 01/01/1999');
    assert.equal(normalizeEraDates(''), '');
    assert.equal(convertDigits(''), '');
  });
});
