/**
 * Tribuna kosasi: burchaklari yumaloq halqa tashqariga siljitilib,
 * har bir qator hosil qilinadi. O'qlar: -x = Stretford End, +x = East
 * Stand, -z = Sir Alex Ferguson Stand, +z = Sir Bobby Charlton Stand.
 * Birlik — metr.
 */
import * as THREE from "three";
import { Batch, textHit, type P3 } from "./kit";

export const RING = { cx: 50, cz: 31, r: 9 };
export const ROW = 0.8;
const Q = Math.PI / 2;

type PieceName = "SW" | "W" | "NW" | "N" | "NE" | "E" | "SE" | "S";
interface Piece {
  name: PieceName;
  arc?: { x: number; z: number; a0: number };
  line?: { a: [number, number]; b: [number, number]; n: [number, number] };
}
const { cx, cz, r: R } = RING;
const PIECES: Record<PieceName, Piece> = {
  SW: { name: "SW", arc: { x: -cx, z: cz, a0: Q } },
  W: { name: "W", line: { a: [-cx - R, cz], b: [-cx - R, -cz], n: [-1, 0] } },
  NW: { name: "NW", arc: { x: -cx, z: -cz, a0: 2 * Q } },
  N: { name: "N", line: { a: [-cx, -cz - R], b: [cx, -cz - R], n: [0, -1] } },
  NE: { name: "NE", arc: { x: cx, z: -cz, a0: 3 * Q } },
  E: { name: "E", line: { a: [cx + R, -cz], b: [cx + R, cz], n: [1, 0] } },
  SE: { name: "SE", arc: { x: cx, z: cz, a0: 0 } },
  S: { name: "S", line: { a: [cx, cz + R], b: [-cx, cz + R], n: [0, 1] } },
};

interface Pt { x: number; z: number; nx: number; nz: number }

function at(p: Piece, t: number, d: number): Pt {
  if (p.arc) {
    const a = p.arc.a0 + t * Q, c = Math.cos(a), s = Math.sin(a);
    return { x: p.arc.x + c * (R + d), z: p.arc.z + s * (R + d), nx: c, nz: s };
  }
  const { a, b, n } = p.line!;
  return {
    x: a[0] + (b[0] - a[0]) * t + n[0] * d,
    z: a[1] + (b[1] - a[1]) * t + n[1] * d,
    nx: n[0], nz: n[1],
  };
}
const pieceLen = (p: Piece, d: number) =>
  p.arc ? (R + d) * Q : Math.hypot(p.line!.b[0] - p.line!.a[0], p.line!.b[1] - p.line!.a[1]);

type Part = [PieceName, number, number];
/** Yoyning devorga (masofa w) yetguncha qismi */
const lim = (w: number, d: number) => Math.asin(Math.min(1, w / (R + d))) / Q;

export interface Tier {
  id: string;
  d0: number;
  y0: number;
  rise: number;
  rows: number;
  parts: (d: number, row: number) => Part[];
}

const FULL: PieceName[] = ["SW", "W", "NW", "N", "NE", "E", "SE", "S"];
export const TIERS: Tier[] = [
  {
    id: "lower", d0: 0, y0: 1, rise: 0.336, rows: 31,
    parts: () => FULL.map((n) => [n, 0, 1]),
  },
  {
    id: "south", d0: 24.8, y0: 11.42, rise: 0.336, rows: 9,
    parts: (d) => [["SE", 1 - lim(12, d), 1], ["S", 0, 1], ["SW", 0, lim(12, d)]],
  },
  {
    id: "second", d0: 23, y0: 14.5, rise: 0.44, rows: 26,
    parts: (d, row) => {
      const s = lim(14.5, d), k = lim(12, d);
      const ends: Part[] = [["SW", 1 - s, 1], ["W", 0, 1]];
      const mid: Part[] = row > 18
        ? [["NW", 0, 1 - k], ["NE", k, 1]]
        : [["NW", 0, 1], ["N", 0, 1], ["NE", 0, 1]];
      return [...ends, ...mid, ["E", 0, 1], ["SE", 0, s]];
    },
  },
  {
    id: "third", d0: 37, y0: 26, rise: 0.46, rows: 17,
    parts: (d) => [["NW", 1 - lim(12, d), 1], ["N", 0, 1], ["NE", 0, lim(12, d)]],
  },
];

/** Nuqtaning halqadan tashqariga masofasi (manfiy — maydon tomonda) */
export function ringDistance(x: number, z: number) {
  const qx = Math.abs(x) - cx, qz = Math.abs(z) - cz;
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - R;
}
export const tierY = (t: Tier, d: number) =>
  t.y0 + Math.floor(Math.max(0, d - t.d0) / ROW) * t.rise;

/* ---------- O'yinchilar tunneli: janubi-g'arbiy burchak, diagonal ---------- */
const K = Math.SQRT1_2;
export const TUNNEL = { half: 2.4, length: 26, height: 3.3 };
/** Tunnel koordinatasi: along — og'izdan ichkariga, side — o'qdan chetga */
export function toTunnel(x: number, z: number) {
  const dx = x + cx, dz = z - cz;
  return { along: -dx * K + dz * K - R, side: dx * K + dz * K };
}
export function fromTunnel(along: number, side: number): [number, number] {
  const a = along + R;
  return [-cx - a * K + side * K, cz + a * K + side * K];
}

/** Halqa bo'ylab nuqtalar (devor, parapet, reklama taxtalari uchun) */
export function ringPath(parts: Part[], d: number, arcSegs = 16) {
  const out: [number, number][][] = [];
  for (const [n, t0, t1] of parts) {
    const p = PIECES[n], k = p.arc ? arcSegs : 1, seg: [number, number][] = [];
    for (let i = 0; i <= k; i++) {
      const q = at(p, t0 + ((t1 - t0) * i) / k, d);
      seg.push([q.x, q.z]);
    }
    out.push(seg);
  }
  return out;
}

export interface BowlMaterials {
  concrete: THREE.Material;
  steps: THREE.Material;
  seat: THREE.Material;
  dark: THREE.Material;
  white: THREE.Material;
}

const RED = new THREE.Color("#cf1d1d");
const DEEP = new THREE.Color("#9c1519");
const WHITE = new THREE.Color("#f4f4f2");
const BLACK = new THREE.Color("#141416");

function seatGeometry(wide: number) {
  const b = new Batch(new THREE.Material());
  const w = wide / 2;
  // Suyanchiq (oldi, orqasi, tepasi) va o'tirg'ich (usti, oldi)
  b.quad([-w, 0.4, -0.17], [w, 0.4, -0.17], [w, 0.88, -0.25], [-w, 0.88, -0.25]);
  b.quad([w, 0.3, -0.24], [-w, 0.3, -0.24], [-w, 0.88, -0.32], [w, 0.88, -0.32]);
  b.quad([-w, 0.88, -0.25], [w, 0.88, -0.25], [w, 0.88, -0.32], [-w, 0.88, -0.32]);
  b.quad([-w, 0.44, 0.2], [w, 0.44, 0.2], [w, 0.4, -0.2], [-w, 0.4, -0.2]);
  b.quad([-w, 0.34, 0.2], [w, 0.34, 0.2], [w, 0.44, 0.2], [-w, 0.44, 0.2]);
  const g = new THREE.Group();
  b.addTo(g);
  return (g.children[0] as THREE.Mesh).geometry as THREE.BufferGeometry;
}

function seatColor(tier: Tier, piece: PieceName, p: Pt, row: number, rnd: number, out: THREE.Color) {
  let hit = false, shadow = false;
  const write = (text: string, width: number, u: number, r0: number, r1: number) => {
    const v = (r: number) => (r - r0 + 0.5) / (r1 - r0);
    if (textHit(text, width, u, v(row))) hit = true;
    else if (textHit(text, width, u - 0.65, v(row))) shadow = true;
  };
  if (tier.id === "lower" && piece === "N") {
    write("MANCHESTER", 100, p.x, 17, 31);
    write("UNITED", 60, p.x, 0, 14);
  } else if (tier.id === "lower" && piece === "W") {
    write("STRETFORD", 62, -p.z, 17, 31);
    write("END", 62 / 3, -p.z, 0, 14);
  }
  if (hit) out.copy(WHITE);
  else if (shadow) out.copy(BLACK);
  else out.copy(tier.id === "third" ? DEEP : RED).multiplyScalar(0.86 + rnd * 0.22);
}

export function buildBowl(scene: THREE.Object3D, mat: BowlMaterials, low: boolean) {
  const concrete = new Batch(mat.concrete, false);
  const dark = new Batch(mat.dark, false);
  const white = new Batch(mat.white, false);
  const pitch = low ? 0.86 : 0.54;
  const geo = seatGeometry(low ? 0.74 : 0.46);

  // Deterministik "tasodif" — har yuklashda bir xil ko'rinish
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  const groups = new Map<string, { m: THREE.Matrix4[]; c: THREE.Color[] }>();
  const stairs: THREE.Matrix4[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const one = new THREE.Vector3(1, 1, 1);
  const place = (p: Pt, y: number) =>
    new THREE.Matrix4().compose(
      new THREE.Vector3(p.x, y, p.z),
      new THREE.Quaternion().setFromAxisAngle(up, Math.atan2(-p.nx, -p.nz)),
      one,
    );
  const inTunnel = (x: number, z: number, d: number, pad: number) => {
    if (d > 8.5) return false;
    const t = toTunnel(x, z);
    return t.along > -3 && Math.abs(t.side) < TUNNEL.half + pad;
  };

  for (const tier of TIERS) {
    const doorRow = tier.id === "lower" ? 14 : tier.id === "south" ? -9 : 4;
    for (let row = 0; row < tier.rows; row++) {
      const d = tier.d0 + row * ROW, y = tier.y0 + row * tier.rise;

      for (const [name, t0, t1] of tier.parts(d, row)) {
        const p = PIECES[name];

        // Beton pog'ona: tik va yotiq yuza
        const segs = p.arc ? 24 : 1;
        for (let i = 0; i < segs; i++) {
          const ta = t0 + ((t1 - t0) * i) / segs, tb = t0 + ((t1 - t0) * (i + 1)) / segs;
          const a = at(p, ta, d), b = at(p, tb, d), c = at(p, tb, d + ROW), e = at(p, ta, d + ROW);
          if (name === "SW" && tier.id === "lower" &&
            (inTunnel(a.x, a.z, d, 0.2) || inTunnel(b.x, b.z, d, 0.2))) continue;
          const yb = row ? y - tier.rise : y - 0.9;
          concrete.quad([a.x, yb, a.z], [b.x, yb, b.z], [b.x, y, b.z], [a.x, y, a.z]);
          concrete.quad([a.x, y, a.z], [b.x, y, b.z], [c.x, y, c.z], [e.x, y, e.z]);
        }

        // Yo'laklar (zinalar) pog'ona bo'ylab teng masofada
        const full = pieceLen(p, d);
        const bays = p.arc ? (d < 20 ? 3 : 5) : full < 80 ? 9 : 10; // yozuvning har harfi bitta sektorga tushadi
        for (let k = 0; k <= bays; k++) {
          const t = k / bays;
          if (t < t0 - 1e-6 || t > t1 + 1e-6) continue;
          const q = at(p, t, d + ROW / 2);
          if (name === "SW" && inTunnel(q.x, q.z, d, 1.2)) continue;
          stairs.push(place(q, y));
          // Tribunaga chiqish eshiklari
          if (row === doorRow && k > 0 && k < bays) {
            const a = Math.atan2(-q.nx, -q.nz);
            dark.box(q.x, y - 0.2, q.z, 2.1, 1.2, 2, a);
            white.box(q.x, y + 1, q.z, 2.3, 0.1, 2.2, a);
          }
        }

        // O'rindiqlar
        const len = full * (t1 - t0), n = Math.floor(len / pitch);
        const key = tier.id + name;
        let g = groups.get(key);
        if (!g) groups.set(key, (g = { m: [], c: [] }));
        for (let i = 0; i < n; i++) {
          const t = t0 + ((i + 0.5) / n) * (t1 - t0);
          const f = t * bays, away = (Math.abs(f - Math.round(f)) / bays) * full;
          if (away < 0.85) continue;
          const k = Math.round(f);
          if (away < 1.7 && k > 0 && k < bays && row >= doorRow - 2 && row <= doorRow + 1) continue;
          const q = at(p, t, d + 0.42);
          if (name === "SW" && inTunnel(q.x, q.z, d, 0.9)) continue;
          // Zaxira o'rindiqlari joyi
          if (name === "S" && tier.id === "lower" && d < 4 && Math.abs(q.x) < 13) continue;
          g.m.push(place(q, y));
          const col = new THREE.Color();
          seatColor(tier, name, q, row, rand(), col);
          g.c.push(col);
        }
      }
    }
  }

  for (const { m, c } of groups.values()) {
    if (!m.length) continue;
    const mesh = new THREE.InstancedMesh(geo, mat.seat, m.length);
    m.forEach((v, i) => {
      mesh.setMatrixAt(i, v);
      mesh.setColorAt(i, c[i]);
    });
    mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    scene.add(mesh);
  }

  const step = new THREE.BoxGeometry(1.15, 0.17, 0.4).translate(0, 0.085, -0.18);
  const sm = new THREE.InstancedMesh(step, mat.steps, stairs.length);
  stairs.forEach((v, i) => sm.setMatrixAt(i, v));
  sm.receiveShadow = true;
  sm.computeBoundingSphere();
  scene.add(sm);

  // Zaxira o'rindiqlari (yirikroq kreslolar)
  const bench: THREE.Matrix4[] = [];
  for (const s of [-1, 1])
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 9; i++)
        bench.push(
          new THREE.Matrix4().compose(
            new THREE.Vector3(s * (2.6 + i * 1.05), 1 + r * 0.42, cz + R + 0.6 + r * 0.95),
            new THREE.Quaternion().setFromAxisAngle(up, Math.PI),
            new THREE.Vector3(1.75, 1.45, 1.3),
          ),
        );
  const bm = new THREE.InstancedMesh(geo, mat.seat, bench.length);
  bench.forEach((v, i) => {
    bm.setMatrixAt(i, v);
    bm.setColorAt(i, RED);
  });
  bm.computeBoundingSphere();
  scene.add(bm);

  concrete.addTo(scene);
  dark.addTo(scene);
  white.addTo(scene);
}

export type { P3, Part };
