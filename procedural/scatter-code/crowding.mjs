// Crowding between species. Higher priority wins. A point is removed if a
// point of another, already-kept species is closer than max(radiusA, radiusB) * crowding.
// Input: [{ name, radius, priority, points }]. Output: same shape, points filtered.
export function crowd(species, { crowding = 0.5 } = {}) {
  const order = species.map((s, i) => i).sort((a, b) => species[b].priority - species[a].priority);
  const kept = []; // { x, y, radius, idx }
  const out = species.map((s) => ({ ...s, points: [] }));
  for (const idx of order) {
    const sp = species[idx];
    const survivors = [];
    for (const p of sp.points) {
      let ok = true;
      for (const q of kept) {
        const lim = Math.max(sp.radius, q.radius) * crowding;
        if ((p.x - q.x) ** 2 + (p.y - q.y) ** 2 < lim * lim) { ok = false; break; }
      }
      if (ok) survivors.push(p);
    }
    for (const p of survivors) kept.push({ x: p.x, y: p.y, radius: sp.radius });
    out[idx].points = survivors;
  }
  return out;
}
