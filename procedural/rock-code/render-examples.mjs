// Tiny software rasteriser: orthographic view, flat shading, z-buffer, PNG via node:zlib.
// Run: node procedural/rock-code/render-examples.mjs
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { makeRock } from './rock.mjs';

const W = 200, H = 200;
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, c]);
}
function png(rgb) {
  const raw = Buffer.alloc((W * 3 + 1) * H);
  for (let y = 0; y < H; y++) { raw[y * (W * 3 + 1)] = 0; rgb.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

function render(mesh, file) {
  const img = Buffer.alloc(W * H * 3), zb = new Float32Array(W * H).fill(-Infinity);
  for (let i = 0; i < W * H; i++) { const g = 235 - Math.floor(i / W / H * 40); img[i * 3] = g; img[i * 3 + 1] = g; img[i * 3 + 2] = g + 8; }
  // view: rotate 30 deg about Y, tilt 25 deg down; light from upper left
  const ay = 0.5, ax = 0.45, cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
  const P = mesh.positions, n = P.length / 3, V = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    const x1 = cy * x + sy * z, z1 = -sy * x + cy * z;
    V[i * 3] = x1; V[i * 3 + 1] = cx * y - sx * z1; V[i * 3 + 2] = sx * y + cx * z1;
  }
  const scale = (W * 0.42) / mesh.boundingRadius, L = [-0.5, 0.7, 0.5], ll = Math.hypot(...L);
  const I = mesh.indices;
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
    const ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2], vx = V[c] - V[a], vy = V[c + 1] - V[a + 1], vz = V[c + 2] - V[a + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    if (nz <= 0) continue; // back face
    const sh = 0.25 + 0.75 * Math.max(0, (nx * L[0] + ny * L[1] + nz * L[2]) / ll);
    const col = [Math.round(150 * sh), Math.round(140 * sh), Math.round(125 * sh)];
    const sx0 = [a, b, c].map((k) => W / 2 + V[k] * scale), sy0 = [a, b, c].map((k) => H / 2 - V[k + 1] * scale), z0 = [a, b, c].map((k) => V[k + 2]);
    const minX = Math.max(0, Math.floor(Math.min(...sx0))), maxX = Math.min(W - 1, Math.ceil(Math.max(...sx0)));
    const minY = Math.max(0, Math.floor(Math.min(...sy0))), maxY = Math.min(H - 1, Math.ceil(Math.max(...sy0)));
    const area = (sx0[1] - sx0[0]) * (sy0[2] - sy0[0]) - (sx0[2] - sx0[0]) * (sy0[1] - sy0[0]);
    if (Math.abs(area) < 1e-9) continue;
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
      const px = x + 0.5, py = y + 0.5;
      const w0 = ((sx0[1] - px) * (sy0[2] - py) - (sx0[2] - px) * (sy0[1] - py)) / area;
      const w1 = ((sx0[2] - px) * (sy0[0] - py) - (sx0[0] - px) * (sy0[2] - py)) / area;
      const w2 = 1 - w0 - w1;
      if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      const z = w0 * z0[0] + w1 * z0[1] + w2 * z0[2], p = y * W + x;
      if (z > zb[p]) { zb[p] = z; img[p * 3] = col[0]; img[p * 3 + 1] = col[1]; img[p * 3 + 2] = col[2]; }
    }
  }
  writeFileSync(new URL('./examples/' + file, import.meta.url), png(img));
}

export const EXAMPLES = [
  ['boulder.png', 7, { size: 1.2, roughness: 0.5, flatness: 0.2, cracks: 0.3, sharpness: 0.2, detail: 0 }],
  ['cracked-slab.png', 21, { size: 1.5, roughness: 0.4, flatness: 0.8, cracks: 1, sharpness: 0.3, detail: 0 }],
  ['jagged.png', 3, { size: 1, roughness: 1, flatness: 0.1, cracks: 0.6, sharpness: 1, detail: 0 }],
  ['boulder-far-320.png', 7, { size: 1.2, roughness: 0.5, flatness: 0.2, cracks: 0.3, sharpness: 0.2, detail: 2 }],
];
for (const [file, seed, s] of EXAMPLES) render(makeRock(seed, s), file);
