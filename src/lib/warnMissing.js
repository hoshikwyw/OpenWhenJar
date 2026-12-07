/**
 * Tells whoever is editing messages.js, in the browser console, that a file
 * it names is missing. Only while developing: the person reading never sees
 * a broken photo or player, just the letter without it.
 *
 * @param {string} kind What failed to load, e.g. "Photo".
 * @param {string} src The path as written in messages.js.
 */
export function warnMissing(kind, src) {
  if (import.meta.env.DEV) console.warn(`${kind} not found: "${src}". Check the path in src/data/messages.js.`);
}
