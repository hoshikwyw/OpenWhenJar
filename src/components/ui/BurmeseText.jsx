import { syllableChunks } from "@/lib/syllables";

/**
 * Burmese text whose lines never break inside a syllable (see
 * lib/syllables). Each closed syllable sits in its own no-wrap span; lines
 * still break between syllables and at spaces as before, and a span adds
 * nothing a screen reader would hear.
 */
export default function BurmeseText({ text }) {
  return syllableChunks(text).map((chunk, i) =>
    chunk.keep ? (
      <span key={i} className="whitespace-nowrap">
        {chunk.text}
      </span>
    ) : (
      chunk.text
    ),
  );
}
