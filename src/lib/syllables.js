/**
 * Burmese syllables that must not be split across lines.
 *
 * The browser breaks Burmese lines between words it finds in a dictionary;
 * a word it does not know, like the name ခိုင့်, it may break anywhere —
 * even inside a syllable, leaving ခို at the end of one line and င့် at the
 * start of the next. (Likewise ကမ္ဘာ, split at its stacked letter: က / မ္ဘာ.)
 *
 * A syllable is at risk where it closes with a final consonant: a consonant
 * with asat (်) or with the stacking sign (္) and the letter stacked below.
 * This finds the whole syllable in those cases: its first consonant and
 * vowel signs, the closing consonant, and any signs after it.
 */
const CLOSED_SYLLABLE =
  /([က-အ][ါ-းျ-ှ]*[က-အ]့?(?:်|္[က-အ])[ါ-းျ-ှ]*)/u;

/**
 * Splits text into pieces; those with `keep` hold one closed syllable each.
 *
 * @param {string} text
 * @returns {{ text: string, keep: boolean }[]}
 */
export function syllableChunks(text) {
  return text
    .split(CLOSED_SYLLABLE)
    .map((part, i) => ({ text: part, keep: i % 2 === 1 }))
    .filter((chunk) => chunk.text);
}
