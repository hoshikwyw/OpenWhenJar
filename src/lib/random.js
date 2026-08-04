// ============================================================
// Deterministic randomness
// ------------------------------------------------------------
// Decorative elements (confetti, particles, sparkles) need to
// look scattered, but calling Math.random() during render makes
// them re-roll on every re-render — the waveform bars used to
// jump every time you hit play/pause.
//
// These helpers derive a stable value from a seed instead, so
// the same seed always produces the same layout while different
// seeds still look random.
// ============================================================

/**
 * Stable pseudo-random number in [0, 1) for a given seed.
 *
 * @param {number} seed
 * @returns {number}
 */
export function pseudoRandom(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Stable pseudo-random number within a range.
 *
 * @param {number} seed
 * @param {number} min Inclusive.
 * @param {number} max Exclusive.
 * @returns {number}
 */
export function randomBetween(seed, min, max) {
  return min + pseudoRandom(seed) * (max - min);
}

/**
 * Stable pick from an array.
 *
 * @template T
 * @param {number} seed
 * @param {readonly T[]} items
 * @returns {T}
 */
export function randomPick(seed, items) {
  return items[Math.floor(pseudoRandom(seed) * items.length)];
}
