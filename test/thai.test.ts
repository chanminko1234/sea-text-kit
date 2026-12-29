import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import {
  normalizeThai,
  reorderThaiMarks,
  segmentThai,
} from '../src/index.js';

interface ThaiFixture {
  markReordering: Array<{ name: string; input: string; expected: string }>;
}

const fixture = JSON.parse(
  readFileSync(
    new URL('../../test/fixtures/thai.json', import.meta.url),
    'utf8',
  ),
) as ThaiFixture;

describe('Thai mark & Sara Am normalization', () => {
  it('normalizes Sara Am, tone marks, and vowels with NFC parity while preserving English loanwords', () => {
    for (const tc of fixture.markReordering) {
      const reordered = reorderThaiMarks(tc.input);
      const normalized = normalizeThai(tc.input).text;
      assert.equal(reordered, tc.expected, tc.name);
      assert.equal(normalized, tc.expected, tc.name);
      assert.equal(normalized, tc.expected.normalize('NFC'), `NFC parity: ${tc.name}`);
      assert.equal(normalized.normalize('NFC'), normalized, `NFC idempotent: ${tc.name}`);
    }
  });

  it('combines invisible stripping, digit conversion, and optional era date normalization', () => {
    const result = normalizeThai(
      'วันที่\u200B ๑๕/๐๓/๒๕๖๘ สั่ง iPhone น\u0E33\u0E49หนักเบา',
      {
        normalizeEraDates: true,
        digits: 'ascii',
      },
    );
    assert.equal(result.text, 'วันที่ 15/03/2025 สั่ง iPhone น้ำหนักเบา');
  });
});

describe('Thai segmentation', () => {
  it('segments Thai words while preserving English loanwords', () => {
    const tokens = segmentThai('สั่ง iPhone 16 Pro ที่ Apple Store', {
      normalize: true,
    });
    assert.ok(tokens.includes('สั่ง'));
    assert.ok(tokens.includes('iPhone'));
    assert.ok(tokens.includes('16'));
    assert.ok(tokens.includes('Pro'));
    assert.ok(tokens.includes('ที่'));
    assert.ok(tokens.includes('Apple'));
    assert.ok(tokens.includes('Store'));
  });

  it('supports zero-dependency cluster mode fallback', () => {
    const clusters = segmentThai('น้ำใจ iPhone', { mode: 'cluster' });
    assert.deepEqual(clusters, ['น้ำ', 'ใจ', 'iPhone']);
  });

  it('deduplicates repeated tone marks and handles empty inputs', () => {
    assert.equal(normalizeThai('ก\u0E48\u0E48ๆ').text, 'ก่ๆ');
    assert.equal(normalizeThai('').text, '');
    assert.deepEqual(segmentThai(''), []);
    assert.deepEqual(segmentThai('   '), []);
  });
});
