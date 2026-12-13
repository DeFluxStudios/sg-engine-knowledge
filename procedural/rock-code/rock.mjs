// Seeded rock mesh maker. No dependencies. MIT, SmokinGames Dev.
// Output is plain typed arrays that drop into THREE.BufferGeometry.

export const TIERS = [5120, 1280, 320]; // triangles for detail 0, 1, 2
export const DEFAULTS = { size: 1, roughness: 0.5, flatness: 0.3, cracks: 0.4, sharpness: 0.3, detail: 0 };

// ---- seeded random numbers (mulberry32 on a hashed seed) ----
function hashSeed(seed) {
  const s = String(seed);
  let h = 2166136261 >>> 0; // FNV-1a
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h;
}
export function makeRandom(seed) {
  let a = hashSeed(seed);
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- 3D value noise and fBm ----
export function makeNoise(rand) {
  const perm = new Uint8Array(512), vals = new Float32Array(256);
  for (let i = 0; i < 256; i++) { perm[i] = i; vals[i] = rand() * 2 - 1; }
  for (let i = 255; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); const t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
  for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];
  const lat = (x, y, z) => vals[perm[perm[perm[x & 255] + (y & 255)] + (z & 255)]];
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const lerp = (a, b, t) => a + (b - a) * t;
  function noise(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const u = fade(x - xi), v = fade(y - yi), w = fade(z - zi);
    return lerp(
      lerp(lerp(lat(xi, yi, zi), lat(xi + 1, yi, zi), u), lerp(lat(xi, yi + 1, zi), lat(xi + 1, yi + 1, zi), u), v),
      lerp(lerp(lat(xi, yi, zi + 1), lat(xi + 1, yi, zi + 1), u), lerp(lat(xi, yi + 1, zi + 1), lat(xi + 1, yi + 1, zi + 1), u), v), w);
  }
  // fBm: add octaves, each double frequency, half strength. Result roughly in [-1, 1].
  // sharp (0..1) blends in "ridged" noise (1 - |n|) which makes crests.
  return function fbm(x, y, z, octaves = 5, sharp = 0) {
    let sum = 0, amp = 0.5, f = 1, norm = 0;
    for (let o = 0; o < octaves; o++) {
      const n = noise(x * f + o * 17.1, y * f, z * f);
      const ridged = 1 - 2 * Math.abs(n);
      sum += amp * ((1 - sharp) * n + sharp * ridged);
      norm += amp; amp *= 0.5; f *= 2.03;
    }
    return sum / norm;
  };
}

// ---- icosphere: 20 * 4^n triangles, shared vertices via a midpoint cache ----
export function icosphere(n) {
  const t = (1 + Math.sqrt(5)) / 2;
  const v = [-1, t, 0, 1, t, 0, -1, -t, 0, 1, -t, 0, 0, -1, t, 0, 1, t, 0, -1, -t, 0, 1, -t, t, 0, -1, t, 0, 1, -t, 0, -1, -t, 0, 1];
  let f = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8,
    3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];
  const verts = [];
  for (let i = 0; i < v.length; i += 3) { const l = Math.hypot(v[i], v[i + 1], v[i + 2]); verts.push(v[i] / l, v[i + 1] / l, v[i + 2] / l); }
  for (let s = 0; s < n; s++) {
    const cache = new Map(), nf = [];
    const mid = (a, b) => {
      const key = a < b ? a * 100000 + b : b * 100000 + a;
      let m = cache.get(key);
      if (m === undefined) {
        const x = verts[a * 3] + verts[b * 3], y = verts[a * 3 + 1] + verts[b * 3 + 1], z = verts[a * 3 + 2] + verts[b * 3 + 2];
        const l = Math.hypot(x, y, z);
        m = verts.length / 3; verts.push(x / l, y / l, z / l); cache.set(key, m);
      }
      return m;
    };
    for (let i = 0; i < f.length; i += 3) {
      const a = f[i], b = f[i + 1], c = f[i + 2], ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
      nf.push(a, ab, ca, b, bc, ab, c, ca, bc, ab, bc, ca);
    }
    f = nf;
  }
  return { dirs: new Float64Array(verts), faces: f };
}

const clamp01 = (x) => Math.min(1, Math.max(0, Number.isFinite(x) ? x : 0));

// Seeded "rock shape" shared by every tier: depends only on seed + settings, never on tier,
// so every LOD samples the same surface and the silhouettes match.
function makeShape(seed, s) {
  const rand = makeRandom(seed);
  const fbm = makeNoise(rand);
  // stretch so rocks are not all round
  const stretch = [0.85 + rand() * 0.35, 1, 0.85 + rand() * 0.35];
  const planeCount = Math.round(s.cracks * 7);
  const planes = [];
  for (let i = 0; i < 7; i++) { // always draw 7 so cracks setting does not shift other random numbers
    const z = rand() * 2 - 1, a = rand() * Math.PI * 2, r = Math.sqrt(1 - z * z);
    planes.push({ n: [r * Math.cos(a), z, r * Math.sin(a)], d: 0.62 + rand() * 0.25 });
  }
  planes.length = planeCount;
  return function shape(dx, dy, dz) {
    let r = 1 + s.roughness * 0.32 * fbm(dx * 1.6 + 3.3, dy * 1.6, dz * 1.6, 5, s.sharpness);
    let x = dx * r * stretch[0], y = dy * r * stretch[1], z = dz * r * stretch[2];
    // cracks: cut flat facets with seeded planes (pull points behind each plane back onto it)
    for (const p of planes) {
      const h = x * p.n[0] + y * p.n[1] + z * p.n[2] - p.d;
      if (h > 0) { const k = h * 0.92; x -= p.n[0] * k; y -= p.n[1] * k; z -= p.n[2] * k; }
    }
    y *= 1 - 0.65 * s.flatness; // flatness squashes the up axis
    return [x * s.size, y * s.size, z * s.size];
  };
}

export function makeRock(seed = 1, settings = {}) {
  const s = { ...DEFAULTS, ...settings };
  for (const k of ['roughness', 'flatness', 'cracks', 'sharpness']) s[k] = clamp01(s[k]);
  s.size = Number.isFinite(s.size) && s.size > 0 ? s.size : 1;
  const detail = Math.min(2, Math.max(0, Math.round(s.detail) || 0));
  const { dirs, faces } = icosphere(4 - detail); // n = 4,3,2 -> 5120,1280,320
  const shape = makeShape(seed, s);
  const vc = dirs.length / 3;
  const positions = new Float32Array(vc * 3), normals = new Float32Array(vc * 3), uvs = new Float32Array(vc * 2);
  for (let i = 0; i < vc; i++) {
    const dx = dirs[i * 3], dy = dirs[i * 3 + 1], dz = dirs[i * 3 + 2];
    const p = shape(dx, dy, dz);
    positions[i * 3] = p[0]; positions[i * 3 + 1] = p[1]; positions[i * 3 + 2] = p[2];
    // spherical projection from the undisplaced direction (seam where atan2 wraps, at -X)
    uvs[i * 2] = clamp01(Math.atan2(dz, dx) / (2 * Math.PI) + 0.5);
    uvs[i * 2 + 1] = clamp01(Math.asin(Math.max(-1, Math.min(1, dy))) / Math.PI + 0.5);
  }
  const indices = vc < 65536 ? new Uint16Array(faces) : new Uint32Array(faces);
  // smooth normals: sum of face normals weighted by area, then normalize
  const acc = new Float64Array(vc * 3);
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 3, b = indices[i + 1] * 3, c = indices[i + 2] * 3;
    const ux = positions[b] - positions[a], uy = positions[b + 1] - positions[a + 1], uz = positions[b + 2] - positions[a + 2];
    const vx = positions[c] - positions[a], vy = positions[c + 1] - positions[a + 1], vz = positions[c + 2] - positions[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const j of [a, b, c]) { acc[j] += nx; acc[j + 1] += ny; acc[j + 2] += nz; }
  }
  let radius = 0; const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < vc; i++) {
    let x = acc[i * 3], y = acc[i * 3 + 1], z = acc[i * 3 + 2], l = Math.hypot(x, y, z);
    if (l < 1e-20) { x = dirs[i * 3]; y = dirs[i * 3 + 1]; z = dirs[i * 3 + 2]; l = 1; }
    normals[i * 3] = x / l; normals[i * 3 + 1] = y / l; normals[i * 3 + 2] = z / l;
    for (let k = 0; k < 3; k++) { const p = positions[i * 3 + k]; if (p < min[k]) min[k] = p; if (p > max[k]) max[k] = p; }
    radius = Math.max(radius, Math.hypot(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]));
  }
  return {
    positions, normals, uvs, indices, triangleCount: indices.length / 3,
    boundingRadius: radius, // sphere centerd on the origin
    collisionBox: { min, max }, // axis-aligned box around the mesh (approximate collider)
    settings: { ...s, detail }, seed,
  };
}

// Distance version: same seed and settings, lower tier (default detail 2 = 320 triangles).
export function makeRockLOD(seed, settings = {}, detail = 2) {
  return makeRock(seed, { ...settings, detail });
}

// All three tiers at once.
export function makeRockSet(seed, settings = {}) {
  return [0, 1, 2].map((d) => makeRock(seed, { ...settings, detail: d }));
}
