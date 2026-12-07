import { readIndexes } from "@/lib/readLetters";

/** Past this many, a row of hearts gets too long for the footer. */
const MAX_HEARTS = 8;

const HEART = "M12 21s-7.5-4.6-9.6-9.4C.9 8 3.2 4 7 4c2.1 0 3.6 1.1 5 3 1.4-1.9 2.9-3 5-3 3.8 0 6.1 4 4.6 7.6C19.5 16.4 12 21 12 21z";

/**
 * One small heart per letter in this mood: the open one highlighted, those
 * already read filled, the rest outlined, so she can see there is more to
 * find. (The order she gets them in is her own; see lib/readLetters.)
 */
export default function LetterHearts({ mood, current }) {
  const read = readIndexes(mood);
  const total = mood.messages.length;
  const unread = mood.messages.filter((_, i) => i !== current && !read.has(i)).length;
  // Not "3 of 3": the order is hers, so what matters is what is left.
  const label = unread ? `စာ ${total} စောင် ရှိတယ်၊ ${unread} စောင် မဖတ်ရသေးဘူး` : `စာ ${total} စောင်လုံး ဖတ်ပြီးပြီ`;

  if (total > MAX_HEARTS) {
    return <span className="ml-auto text-xs text-ink-soft font-body whitespace-nowrap">{unread ? `${unread} စောင် မဖတ်ရသေး` : "အားလုံး ဖတ်ပြီးပြီ"}</span>;
  }

  return (
    <span role="img" aria-label={label} title={label} className="ml-auto flex shrink-0 items-center gap-1">
      {mood.messages.map((_, i) => {
        const isCurrent = i === current;
        const isRead = read.has(i);
        return (
          <svg
            key={i}
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={`
              transition-[width,height,color] duration-300 ease-smooth
              ${isCurrent ? "size-3.5 text-dusty-rose" : `size-2.5 ${isRead ? "text-dusty-rose/50" : "text-dusty-rose"}`}
            `}
          >
            <path
              d={HEART}
              fill={isCurrent || isRead ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth={isCurrent || isRead ? 0 : 2.5}
            />
          </svg>
        );
      })}
    </span>
  );
}
