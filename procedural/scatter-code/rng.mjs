// Seeded random numbers (mulberry32-style). Same seed -> same sequence.
export function makeRng(seed = 1) {
  let a = hashSeed(seed) >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Turn a number or string (plus an optional salt) into a 32-bit seed.
export function hashSeed(seed, salt = '') {
  const s = String(seed) + '|' + salt;
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

// A separate stream for each stage so stages do not disturb each other.
export const subRng = (seed, salt) => makeRng(hashSeed(seed, salt));
