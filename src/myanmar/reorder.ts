/**
 * Canonical Myanmar Unicode mark ordering (following Myanmar Unicode logical storage order).
 *
 * Within a syllable after the base consonant (and any stacked consonant):
 * 1. Medials: ျ (U+103B) -> ြ (U+103C) -> ွ (U+103D) -> ှ (U+103E)
 * 2. Vowel E: ေ (U+1031)
 * 3. Upper vowels: ိ (U+102D), ီ (U+102E)
 * 4. Lower vowels: ု (U+102F), ူ (U+1030)
 * 5. Tall/short AA: ါ (U+102B), ာ (U+102C)
 * 6. Vowel AI / Anusvara: ဲ (U+1032), ံ (U+1036)
 * 7. Asat: ် (U+103A) — kept in logical order before dot below (e.g. ါ်, ာ်, ့်)
 * 8. Tone marks: ့ (U+1037) before း (U+1038)
 */

const MARK_RANK: Readonly<Record<string, number>> = {
  '\u103B': 10, // Medial Ya ျ
  '\u103C': 11, // Medial Ra ြ
  '\u103D': 12, // Medial Wa ွ
  '\u103E': 13, // Medial Ha ှ
  '\u1031': 20, // Vowel E ေ
  '\u102D': 30, // Vowel I ိ
  '\u102E': 31, // Vowel II ီ
  '\u102F': 40, // Vowel U ု
  '\u1030': 41, // Vowel UU ူ
  '\u102B': 50, // Tall AA ါ
  '\u102C': 51, // AA ာ
  '\u1032': 60, // Vowel AI ဲ
  '\u1036': 61, // Anusvara ံ
  '\u103A': 70, // Asat ်
  '\u1037': 80, // Dot below ့
  '\u1038': 90, // Visarga း
};

// Matches a contiguous run of Myanmar combining/dependent marks (excluding virama U+1039
// and excluding kinzi U+103A immediately followed by U+1039).
const MYANMAR_MARK_RUN_RE =
  /([\u102B-\u1032\u1036-\u1038\u103A-\u103E]+)(?!\u1039)/g;

/**
 * Reorders Myanmar Unicode medials, dependent vowels, and tone marks into
 * canonical storage order and deduplicates repeated identical marks.
 */
export function reorderMyanmarMarks(input: string): string {
  return input.replace(MYANMAR_MARK_RUN_RE, (run) => {
    if (run.length <= 1) {
      return run;
    }

    const chars = Array.from(run);
    chars.sort((a, b) => (MARK_RANK[a] ?? 999) - (MARK_RANK[b] ?? 999));

    // Deduplicate identical consecutive marks (e.g. ုု -> ု, ့့ -> ့)
    let deduped = '';
    let prev = '';
    for (const ch of chars) {
      if (ch !== prev) {
        deduped += ch;
        prev = ch;
      }
    }

    return deduped;
  });
}
