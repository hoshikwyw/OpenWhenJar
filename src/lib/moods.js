import { categories } from "@/data/messages";

/**
 * The moods from messages.js, made safe to show while it is being edited:
 * a half-written mood leaves the jar working instead of breaking the page.
 *
 *   No letters yet      the card is left out until it has one
 *   Empty letter        ({} or only blank text) skipped
 *   Same id twice       the second gets "-2", so both cards work
 *   Missing colours     the hug card's pink; missing emoji 💌
 *   Zawgyi text         shown as typed, with a warning (it cannot be fixed
 *                       safely here; convert it to Unicode)
 *
 * Each fix is explained in the browser console while developing.
 */

const DEFAULTS = {
  emoji: "💌",
  color: "bg-blush",
  textColor: "text-plum-deep",
  borderColor: "border-blush",
  glowColor: "rgba(244, 182, 194, 0.6)",
};

function hint(text) {
  if (import.meta.env.DEV) console.warn(`${text} Check src/data/messages.js.`);
}

/**
 * True for Burmese typed in Zawgyi, the older encoding some keyboards still
 * use. It looks right on a Zawgyi phone, but the app reads Unicode, so she
 * would see jumbled letters. Each pattern is impossible in Unicode Burmese:
 *   ေ starting a word   Zawgyi stores it before its consonant, as drawn
 *   ္ before no letter   Zawgyi uses it as the asat (Unicode: ်)
 *   U+1060–U+1097        Zawgyi's stacked forms; unused in Unicode Burmese
 */
const ZAWGYI = /(^|[\s\p{P}])ေ|္(?![က-အ])|[ၠ-႗]/u;
const looksLikeZawgyi = (value) => typeof value === "string" && ZAWGYI.test(value);

const filled = (value) => typeof value === "string" && value.trim() !== "";
const hasContent = (message) => message && ["text", "note", "photo", "audio"].some((key) => filled(message[key]));

function tidy(list) {
  const seen = new Set();
  const moods = [];

  list.forEach((category, i) => {
    const name = `Mood ${i + 1}${category?.label ? ` ("${category.label}")` : ""}`;
    const messages = (Array.isArray(category?.messages) ? category.messages : []).filter(hasContent);
    const skipped = (category?.messages?.length ?? 0) - messages.length;
    if (skipped > 0) hint(`${name} has ${skipped} empty message${skipped === 1 ? "" : "s"}, left out.`);
    if (messages.length === 0) {
      hint(`${name} has no messages yet, so its card is hidden.`);
      return;
    }

    let id = filled(category.id) ? category.id : `mood-${i + 1}`;
    if (seen.has(id)) {
      let n = 2;
      while (seen.has(`${id}-${n}`)) n++;
      hint(`${name} uses the id "${id}" again; ids must differ. Using "${id}-${n}" for now.`);
      id = `${id}-${n}`;
    }
    seen.add(id);

    const zawgyi = [category.label, ...messages.flatMap((message) => [message.text, message.note])].filter(looksLikeZawgyi);
    if (zawgyi.length) {
      hint(`${name}: ${zawgyi.length} piece${zawgyi.length === 1 ? " of text looks" : "s of text look"} like Zawgyi, not Unicode, and will show as jumbled letters (e.g. "${zawgyi[0].slice(0, 24)}…"). Convert to Unicode first, for example with a Zawgyi-to-Unicode converter.`);
    }

    const missing = Object.keys(DEFAULTS).filter((key) => !filled(category[key]));
    if (missing.length) hint(`${name} has no ${missing.join(", ")}; using the default.`);

    const given = Object.fromEntries(Object.entries(category).filter(([, value]) => value != null && value !== ""));
    moods.push({ ...DEFAULTS, ...given, id, messages });
  });

  return moods;
}

export const moods = tidy(Array.isArray(categories) ? categories : []);
