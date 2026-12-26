import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { normalizeForSearch } from '../src/index.js';

interface SearchFixture {
  parityPairs: Array<{ name: string; a: string; b: string }>;
}

const fixture = JSON.parse(
  readFileSync(
    new URL('../../test/fixtures/search.json', import.meta.url),
    'utf8',
  ),
) as SearchFixture;

describe('normalizeForSearch()', () => {
  it('produces identical search keys across copy-pasted zero-width chars, Zawgyi/Unicode, Thai marks, and digits', () => {
    for (const pair of fixture.parityPairs) {
      const a = normalizeForSearch(pair.a);
      const b = normalizeForSearch(pair.b);
      assert.equal(a.text, b.text, pair.name);
    }
  });

  it('preserves non-fatal warnings when mixed Myanmar encoding is queried', () => {
    const res = normalizeForSearch('ရန်ကုန် မဂ\u1064လာပါ');
    assert.equal(res.myanmarEncoding, 'mixed');
    assert.equal(res.text, 'ရန်ကုန် မင်္ဂလာပါ');
    assert.ok(res.warnings.some((w) => w.code === 'MIXED_MYANMAR_ENCODING'));
  });

  it('respects optional flags (lowercase: false, digits: false, normalizeEraDates: true)', () => {
    const res = normalizeForSearch('วันที่ 15/03/2568 Apple Store', {
      lowercase: false,
      normalizeEraDates: true,
    });
    assert.equal(res.text, 'วันที่ 15/03/2025 Apple Store');
  });
});
