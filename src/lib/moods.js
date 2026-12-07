import { categories } from "@/data/messages";

/**
 * The moods from messages.js, made safe to show while it is being edited:
 * a half-written mood leaves the jar working instead of breaking the page.
 *
 *   No letters yet      the card is left out until it has one
 *   Empty letter        ({} or only blank text) skipped
 *   Same id twice       the second gets "-2", so both cards work
 *   Missing colours     the hug card's pink; missing emoji 💌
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

    const missing = Object.keys(DEFAULTS).filter((key) => !filled(category[key]));
    if (missing.length) hint(`${name} has no ${missing.join(", ")}; using the default.`);

    const given = Object.fromEntries(Object.entries(category).filter(([, value]) => value != null && value !== ""));
    moods.push({ ...DEFAULTS, ...given, id, messages });
  });

  return moods;
}

export const moods = tidy(Array.isArray(categories) ? categories : []);
