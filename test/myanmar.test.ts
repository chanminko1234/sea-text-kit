import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import {
  detectMyanmarEncoding,
  normalizeMyanmar,
  reorderMyanmarMarks,
  segmentMyanmarSyllables,
  zawgyiToUnicode,
} from '../src/index.js';

interface MyanmarFixture {
  zawgyiToUnicode: Array<{ name: string; input: string; expected: string }>;
  mixedEncoding: Array<{
    name: string;
    input: string;
    expected: string;
    expectedWarningCode: string;
  }>;
  canonicalReorder: Array<{ name: string; input: string; expected: string }>;
  syllableSegmentation: Array<{
    name: string;
    input: string;
    expected: string[];
  }>;
}

const fixture = JSON.parse(
  readFileSync(
    new URL('../../test/fixtures/myanmar.json', import.meta.url),
    'utf8',
  ),
) as MyanmarFixture;

describe('Myanmar encoding detection', () => {
  it('classifies Unicode, Zawgyi, mixed, and neutral inputs accurately', () => {
    const unicode = detectMyanmarEncoding('မင်္ဂလာပါ ရန်ကုန်');
    assert.equal(unicode.encoding, 'unicode');
    assert.ok(unicode.confidence >= 0.8);
    assert.equal(unicode.warnings.length, 0);

    const zawgyi = detectMyanmarEncoding('မဂ\u1064လာပါ ရန\u1039ကုန\u1039');
    assert.equal(zawgyi.encoding, 'zawgyi');
    assert.ok(zawgyi.confidence >= 0.8);

    const neutral = detectMyanmarEncoding('Hello world 2026');
    assert.equal(neutral.encoding, 'neutral');
    assert.equal(neutral.confidence, 1);
    assert.equal(neutral.warnings.length, 0);
  });

  it('emits MIXED_MYANMAR_ENCODING warning on mixed Zawgyi/Unicode text', () => {
    for (const tc of fixture.mixedEncoding) {
      const detected = detectMyanmarEncoding(tc.input);
      assert.equal(detected.encoding, 'mixed', tc.name);
      assert.ok(
        detected.warnings.some((w) => w.code === tc.expectedWarningCode),
        `Expected warning ${tc.expectedWarningCode} for ${tc.name}`,
      );
    }
  });
});

describe('Myanmar Zawgyi conversion & normalization', () => {
  it('converts Zawgyi fixtures to canonical Unicode', () => {
    for (const tc of fixture.zawgyiToUnicode) {
      const result = normalizeMyanmar(tc.input);
      assert.equal(result.encoding, 'zawgyi', tc.name);
      assert.equal(result.convertedFromZawgyi, true, tc.name);
      assert.equal(result.text, tc.expected, tc.name);
    }
  });

  it('handles mixed Zawgyi/Unicode with warning and no silent truncation', () => {
    for (const tc of fixture.mixedEncoding) {
      const result = normalizeMyanmar(tc.input);
      assert.equal(result.encoding, 'mixed', tc.name);
      assert.equal(result.text, tc.expected, tc.name);
      assert.ok(
        result.warnings.some((w) => w.code === tc.expectedWarningCode),
        tc.name,
      );
    }
  });

  it('reorders non-canonical Myanmar marks', () => {
    for (const tc of fixture.canonicalReorder) {
      assert.equal(reorderMyanmarMarks(tc.input), tc.expected, tc.name);
    }
  });

  it('supports direct zawgyiToUnicode() helper', () => {
    assert.equal(zawgyiToUnicode('ရန\u1039ကုန\u1039'), 'ရန်ကုန်');
  });
});

describe('Myanmar syllable segmentation', () => {
  it('keeps kinzi, stacked consonants, and asat codas attached to base consonants', () => {
    for (const tc of fixture.syllableSegmentation) {
      const tokens = segmentMyanmarSyllables(tc.input);
      assert.deepEqual(tokens, tc.expected, tc.name);

      // Invariant: never emit orphan kinzi, orphan virama, or orphan asat tokens
      for (const token of tokens) {
        assert.doesNotMatch(token, /^\u1004\u103A\u1039$/, `Orphan kinzi in ${tc.name}`);
        assert.doesNotMatch(token, /^\u1039|\u1039$/, `Orphan virama in ${tc.name}`);
        assert.doesNotMatch(token, /^\u103A/, `Orphan asat in ${tc.name}`);
      }
    }
  });

  it('never emits orphan kinzi, virama, or asat tokens in mixed sentences', () => {
    const tokens = segmentMyanmarSyllables('မင်္ဂလာပါ Yangon တက္ကသိုလ် ၂၀၂၆။');
    assert.deepEqual(tokens, ['မ', 'င်္ဂ', 'လာ', 'ပါ', 'Yangon', 'တ', 'က္က', 'သိုလ်', '၂၀၂၆', '။']);
    for (const token of tokens) {
      assert.doesNotMatch(token, /^\u1004\u103A\u1039$/);
      assert.doesNotMatch(token, /^\u1039|\u1039$/);
      assert.doesNotMatch(token, /^\u103A/);
    }
  });

  it('supports optional normalization before segmenting Zawgyi text', () => {
    assert.deepEqual(
      segmentMyanmarSyllables('မဂ\u1064လာပါ', { normalize: true }),
      ['မ', 'င်္ဂ', 'လာ', 'ပါ'],
    );
  });

  it('keeps ၎င်း intact and handles empty or whitespace-only inputs', () => {
    assert.deepEqual(segmentMyanmarSyllables('၎င်း'), ['၎င်း']);
    assert.deepEqual(segmentMyanmarSyllables(''), []);
    assert.deepEqual(segmentMyanmarSyllables('   '), []);
    assert.equal(normalizeMyanmar('').text, '');
  });
});
