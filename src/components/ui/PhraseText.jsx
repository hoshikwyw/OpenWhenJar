/**
 * Text as phrases: split at its spaces, and before a closing "အခါ" or
 * "ချိန်မှာ" ("when"). Mood labels are often written without spaces, like
 * အဖက်ခံချင်တဲ့အခါ, and where one ran a few px too wide the browser broke it
 * mid-word (အဖက်ခံ / ချင်တဲ့အခါ) instead of at အဖက်ခံချင်တဲ့ / အခါ.
 *
 * @returns {{ text: string, spaceBefore: boolean }[]}
 */
function phrases(text) {
  return text.split(" ").flatMap((word, i) =>
    word
      .split(/(?=(?:အခါ|ချိန်မှာ)$)/)
      .filter(Boolean)
      .map((part, j) => ({ text: part, spaceBefore: i > 0 && j === 0 })),
  );
}

/**
 * Each phrase is an inline-block, so a line breaks between phrases first,
 * and inside one only when that phrase alone is too wide for the line.
 * (Screen readers hear a short pause before အခါ: the same words.)
 */
export default function PhraseText({ text }) {
  return (
    <span>
      {phrases(text).map((phrase, i) => (
        <span key={i}>
          {phrase.spaceBefore && " "}
          <span className="inline-block max-w-full wrap-anywhere">{phrase.text}</span>
        </span>
      ))}
    </span>
  );
}
