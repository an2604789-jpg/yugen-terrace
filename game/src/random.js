/**
 * Deterministic Mulberry32 PRNG utilities so every simulation run and shot reproduces cleanly.
 */
export function createRng(seed = 11) {
  let state = (Number(seed) >>> 0) || 1;
  return function nextFloat() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randRange(rng, min, max) {
  return min + (max - min) * rng();
}

export function randInt(rng, minInclusive, maxInclusive) {
  return Math.floor(randRange(rng, minInclusive, maxInclusive + 1));
}

export function pickOne(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

export function pickWeighted(rng, items, weightFn) {
  let total = 0;
  for (const item of items) total += Math.max(0, weightFn(item));
  if (total <= 0) return items[0];
  let roll = rng() * total;
  for (const item of items) {
    roll -= Math.max(0, weightFn(item));
    if (roll <= 0) return item;
  }
  return items[items.length - 1];
}
