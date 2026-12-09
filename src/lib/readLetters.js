/**
 * Which letters she has already read, so the jar shows new ones first.
 *
 * Kept on her device only (localStorage), per mood. A letter is known by
 * what it says rather than its place in the list, so reordering messages.js
 * changes nothing, and a letter added later is the next one she gets in
 * that mood. Once every letter in a mood is read, a new round starts.
 */

const STORAGE_KEY = "openjar-read";

/** Short, stable fingerprint of a letter's content. */
function letterKey(message) {
  const content = [message.text, message.note, message.photo, message.audio].join("\u0000");
  let hash = 5381;
  for (let i = 0; i < content.length; i++) hash = (hash * 33) ^ content.charCodeAt(i);
  return (hash >>> 0).toString(36);
}

function load() {
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY)) ?? {};
  } catch {
    return {}; // private browsing, storage off, or an old format
  }
}

// Read once; also the fallback when storage cannot be written.
const read = load();

function save() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(read));
  } catch {
    // Can't remember between visits; still works for this one.
  }
}

/** This mood's record: every letter ever shown, those read this round, and
 *  whether she has ever read them all (`done`). */
function record(mood) {
  const inMessages = new Set(mood.messages.map(letterKey));
  // Letters no longer in messages.js are forgotten.
  const keep = (keys) => (Array.isArray(keys) ? keys.filter((key) => inMessages.has(key)) : []);
  const stored = read[mood.id] ?? {};
  return { shown: keep(stored.shown), round: keep(stored.round), done: stored.done === true };
}

/** Remembers that the letter at `index` of this mood has been read. */
export function markRead(mood, index) {
  const before = JSON.stringify(read[mood.id]);
  const { shown, round, done } = record(mood);
  const key = letterKey(mood.messages[index]);
  if (!shown.includes(key)) shown.push(key);
  if (!round.includes(key)) round.push(key);
  read[mood.id] = { shown, round, done: done || shown.length === mood.messages.length };
  if (JSON.stringify(read[mood.id]) !== before) save();
}

/**
 * The next letter to show in this mood, never the one on screen (`current`):
 * one she has never seen if there is one (a letter added since her last
 * visit), else one she has not read this round, at random. When all are
 * read, a new round.
 */
export function pickLetter(mood, current = -1) {
  const { shown, round, done } = record(mood);
  const others = mood.messages.map((_, i) => i).filter((i) => i !== current);
  const unless = (keys) => others.filter((i) => !keys.includes(letterKey(mood.messages[i])));

  let candidates = unless(shown);
  if (candidates.length === 0) candidates = unless(round);
  if (candidates.length === 0) {
    // All read: start over, counting only the letter on screen as read, and
    // not opening on the one she read last.
    const last = current >= 0 ? letterKey(mood.messages[current]) : round.at(-1);
    read[mood.id] = { shown, round: current >= 0 ? [last] : [], done };
    save();
    candidates = others.filter((i) => letterKey(mood.messages[i]) !== last);
    if (candidates.length === 0) candidates = others;
  }
  if (candidates.length === 0) return 0; // a mood with one letter
  return candidates[Math.floor(Math.random() * candidates.length)];
}

/** Which of this mood's letters (by index) she has ever read. */
export function readIndexes(mood) {
  const { shown } = record(mood);
  return new Set(mood.messages.flatMap((message, i) => (shown.includes(letterKey(message)) ? [i] : [])));
}

/**
 * Whether the letter at `index` is the last of this mood she had never
 * seen: opening it completes the mood. Ask before it is marked read.
 */
export function completesMood(mood, index) {
  const seen = readIndexes(mood);
  return !seen.has(index) && seen.size === mood.messages.length - 1;
}

/**
 * Whether this mood has a letter written since she last read them all: for
 * the "new" badge on its card. Not for a mood she is still reading through,
 * or the cards would all say "new" on her first visits.
 */
export function hasNewLetters(mood) {
  const { shown, round, done } = record(mood);
  const unseen = mood.messages.length - shown.length;
  if (!done && unseen === 0 && shown.length > 0) {
    // Read them all before `done` was kept: remember it now, so a letter
    // added later still counts as new.
    read[mood.id] = { shown, round, done: true };
    save();
  }
  return done && unseen > 0;
}
