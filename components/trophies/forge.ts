/**
 * Kubok yasash uchun yordamchilar: aylanma jism, dasta, lenta, bo'rtma naqsh
 * va materiallar. Birlik — detsimetr, kubok tagi y = 0, old tomoni +z.
 */
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { canvasTexture } from "@/components/stadium/kit";
import { TROPHIES, type TrophyId } from "@/lib/trophies";

export type P2 = [number, number];
export type P3 = [number, number, number];
export type Geo = THREE.BufferGeometry;

export interface Fonts {
  /** Sarlavha shrifti */
  display: string;
  text: string;
}

export const TAU = Math.PI * 2;
const v2 = (p: P2) => new THREE.Vector2(...p);
const v3 = (p: P3) => new THREE.Vector3(...p);

export const years = (id: TrophyId) => TROPHIES.find((t) => t.id === id)!.wins.map((w) => w.year);

/* ---------- Geometriya yordamchilari ---------- */

/** [radius, balandlik] nuqtalari orqali silliq chiziq */
export const smooth = (pts: P2[], per = 9) =>
  pts.length < 3 ? pts.map(v2) : new THREE.SplineCurve(pts.map(v2)).getPoints((pts.length - 1) * per);

/** Aylanma jism. Bo'limlar orasida qirra o'tkir qoladi, ichida silliq. */
export function turn(sections: P2[][], segs = 96): Geo {
  return join(sections.map((s) => new THREE.LatheGeometry(smooth(s), segs)));
}

/** Atributlari bir xil bo'lishi uchun faqat keraklisini qoldirib birlashtiradi */
export function join(list: Geo[]): Geo {
  const flat = list.map((g) => {
    const n = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(n.attributes))
      if (!["position", "normal", "uv"].includes(k)) n.deleteAttribute(k);
    return n;
  });
  const out = mergeGeometries(flat);
  for (const g of list) g.dispose();
  return out;
}

/** Aylanma jismga bo'ylama ariqchalar. amp(y) — chuqurlik ulushi */
export function flute(pts: P2[], count: number, amp: (y: number) => number): Geo {
  const segs = count * 8;
  const g = new THREE.LatheGeometry(smooth(pts, 14), segs);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i);
    const k = 1 + amp(y) * (Math.abs(Math.sin((Math.atan2(x, z) * count) / 2)) - 0.6);
    p.setXYZ(i, x * k, y, z * k);
  }
  g.computeVertexNormals();
  // Boshi va oxiri tutashgan joyda chok ko'rinmasin
  const n = g.attributes.normal, row = p.count / (segs + 1);
  for (let j = 0; j < row; j++) {
    const a = j, b = segs * row + j;
    const m = new THREE.Vector3().fromBufferAttribute(n, a)
      .add(new THREE.Vector3().fromBufferAttribute(n, b)).normalize();
    n.setXYZ(a, m.x, m.y, m.z);
    n.setXYZ(b, m.x, m.y, m.z);
  }
  return g;
}

/** Burchaklari r radiusda yumaloqlangan siniq chiziq (XY tekisligi) */
export function cornered(pts: P2[], r: number): THREE.CurvePath<THREE.Vector3> {
  const path = new THREE.CurvePath<THREE.Vector3>();
  const p = pts.map(([x, y]) => new THREE.Vector3(x, y, 0));
  let from = p[0];
  for (let i = 1; i < p.length - 1; i++) {
    const a = p[i].clone().add(p[i - 1].clone().sub(p[i]).setLength(r));
    const b = p[i].clone().add(p[i + 1].clone().sub(p[i]).setLength(r));
    path.add(new THREE.LineCurve3(from, a));
    path.add(new THREE.QuadraticBezierCurve3(a, p[i], b));
    from = b;
  }
  path.add(new THREE.LineCurve3(from, p[p.length - 1]));
  return path;
}

/** XY tekisligidagi egri bo'ylab dasta: w — z bo'yicha eni, h — qalinligi */
export function handle(
  line: P2[] | THREE.Curve<THREE.Vector3>,
  w: (t: number) => number,
  h: (t: number) => number,
  steps = 72,
  /** 1 — ellips, 0 ga yaqin — to'rtburchak kesim */
  round = 0.7,
): Geo {
  const curve = Array.isArray(line)
    ? new THREE.CatmullRomCurve3(line.map(([x, y]) => new THREE.Vector3(x, y, 0)))
    : line;
  const K = 24, pos: number[] = [], idx: number[] = [];
  const f = (q: number) => Math.sign(q) * Math.abs(q) ** round;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, c = curve.getPointAt(t), d = curve.getTangentAt(t);
    // Uchlari yumaloqlanib yopiladi
    const cap = Math.sqrt(Math.min(1, Math.min(t, 1 - t) * 45));
    for (let k = 0; k <= K; k++) {
      const a = (k / K) * TAU;
      const n = f(Math.cos(a)) * h(t) * cap, b = f(Math.sin(a)) * w(t) * cap;
      pos.push(c.x - d.y * n, c.y + d.x * n, b);
    }
  }
  for (let i = 0; i < steps; i++)
    for (let k = 0; k < K; k++) {
      const a = i * (K + 1) + k, b = a + K + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  return mesh(pos, idx);
}

function mesh(pos: number[], idx: number[], uv?: number[]): Geo {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv ?? new Array((pos.length / 3) * 2).fill(0), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** 180° burilgan nusxa: chap va o'ng tomon uchun */
export const mirror = (g: Geo) => g.clone().rotateY(Math.PI);

export function blob(x: number, y: number, z: number, sx: number, sy: number, sz: number, rz = 0): Geo {
  return new THREE.SphereGeometry(1, 16, 12).scale(sx, sy, sz).rotateZ(rz).translate(x, y, z);
}

export function tube(pts: P3[], r: number, steps = 24): Geo {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v3)), steps, r, 8);
}

/**
 * Dastaga tashlab qo'yilgan atlas lenta: orqadan chiqib, dasta ustidan oshib,
 * oldinga tushadi. x — markazi, top — dasta usti, len — osilgan qismi.
 */
export function ribbon(o: {
  x: number; top: number; len: number; width: number; gap: number;
  lean?: number; phase?: number; cut?: "v" | "slant";
}): Geo {
  const { x, top, len, width, gap, lean = 0, phase = 0, cut = "v" } = o;
  const U = 10, V = 90, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= V; j++) {
    const v = (j / V) * 2 - 1; // -1 — orqa uchi, 0 — dasta usti, 1 — old uchi
    const side = v < 0 ? -1 : 1, d = Math.abs(v);
    for (let i = 0; i <= U; i++) {
      const u = i / U - 0.5;
      // Uchi kesiladi; yozuv qiyshaymasligi uchun faqat oxirgi 12 foizi cho'ziladi
      const notch = cut === "v" ? 0.8 * (1 - Math.abs(u) * 2) : 0.6 * (u + 0.5);
      const s = len * (side < 0 ? 0.94 : 1) * (d < 0.88 ? d : 0.88 + (d - 0.88) * (1 - notch));
      const fold = Math.min(1, s / 0.22);
      const wave = 0.055 * Math.sin(s * 1.9 + phase + side) + 0.03 * Math.sin(s * 3.3 + u * 5 + phase * 2);
      pos.push(
        x + u * width * (1 - 0.12 * Math.exp(-s * 2.5)) + lean * s,
        top - s + 0.05 * (1 - fold),
        side * (gap * Math.sin((fold * Math.PI) / 2) + wave * Math.min(1, s)),
      );
      uv.push(i / U, 1 - j / V);
    }
  }
  for (let j = 0; j < V; j++)
    for (let i = 0; i < U; i++) {
      const a = j * (U + 1) + i, b = a + U + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  return mesh(pos, idx, uv);
}

/* ---------- Bo'rtma naqsh ---------- */

/** Kosa sirti: naqsh shu profil ustiga yotqiziladi */
export function surface(profile: P2[]) {
  const prof = smooth(profile, 14);
  const r = (y: number) => {
    const i = Math.min(prof.length - 1, Math.max(1, prof.findIndex((p) => p.y >= y)));
    const a = prof[i - 1], b = prof[i];
    return a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y || 1);
  };
  const at = (angle: number, y: number, lift = 0): P3 => {
    const k = r(y) + lift;
    return [Math.sin(angle) * k, y, Math.cos(angle) * k];
  };
  /** Chetlari silliq tushadigan yostiqcha; outline(t) — markazdan [yon, tik] */
  const pad = (angle: number, y: number, lift: number, outline: (t: number) => P2): Geo => {
    const R = 7, N = 72, pos: number[] = [], idx: number[] = [];
    for (let k = 0; k <= R; k++)
      for (let i = 0; i <= N; i++) {
        const [u, v] = outline((i / N) * TAU), q = k / R;
        const yy = y + v * q;
        pos.push(...at(angle + (u * q) / r(yy), yy, lift * (1 - q ** 5) - 0.004));
      }
    for (let k = 0; k < R; k++)
      for (let i = 0; i < N; i++) {
        const a = k * (N + 1) + i, b = a + N + 1;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    return mesh(pos, idx);
  };
  /** Sirtdagi tomchi; tilt — sirt bo'ylab burilishi */
  const bead = (angle: number, y: number, su: number, sv: number, tilt = 0, lift = 0.02, depth = 0.6): Geo => {
    const slope = Math.atan((r(y + 0.04) - r(y - 0.04)) / 0.08);
    const g = new THREE.SphereGeometry(1, 12, 9).scale(su, sv, Math.min(su, sv) * depth);
    return g.rotateZ(tilt).rotateX(slope).rotateY(angle).translate(...at(angle, y, lift));
  };
  /** Sirt bo'ylab chiziq: nuqtalar [burchak, balandlik] */
  const line = (pts: P2[], radius: number, lift = 0.02, steps = 30): Geo =>
    tube(pts.map(([a, y]) => at(a, y, lift)), radius, steps);
  return { r, at, pad, bead, line };
}

/* ---------- Materiallar ---------- */

export const metal = (color: string, roughness: number) =>
  new THREE.MeshStandardMaterial({ color, metalness: 1, roughness });

/** Oynadek yaltiroq kumush */
export const silver = () => metal("#f6f6f8", 0.05);
export const gold = () => metal("#f3b63e", 0.16);

/** Atlas; text berilsa lentaning ikkala uchiga bo'yiga yoziladi */
export function satin(color: string, text?: { value: string; ink: string; font: string }) {
  const map = text && canvasTexture(160, 2048, (c) => {
    c.fillStyle = color;
    c.fillRect(0, 0, 160, 2048);
    c.fillStyle = text.ink;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `400 92px ${text.font}`;
    // Pastki yarmi oldinga, tepadagisi orqaga tushadi
    for (const [y, turn] of [[1560, -1], [488, 1]]) {
      c.save();
      c.translate(82, y);
      c.rotate((turn * Math.PI) / 2);
      c.fillText(text.value, 0, 0, 860);
      c.restore();
    }
  });
  if (map) map.anisotropy = 8;
  return new THREE.MeshPhysicalMaterial({
    color: map ? "#ffffff" : color, map: map ?? null, roughness: 0.5,
    sheen: 0.25, sheenColor: new THREE.Color(color), sheenRoughness: 0.4, side: THREE.DoubleSide,
  });
}

/** Oq hoshiyali lenta: ichida ketma-ket rangli bo'laklar, har birida o'z yozuvi */
export function blockSatin(blocks: { value: string; color: string }[], font: string) {
  const map = canvasTexture(192, 2048, (c) => {
    c.fillStyle = "#f7f5f1";
    c.fillRect(0, 0, 192, 2048);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `400 88px ${font}`;
    const H = 760 / blocks.length;
    // Pastki yarmi oldinga, tepadagisi orqaga tushadi
    for (const [y, turn] of [[1024, 1], [1024, -1]]) {
      c.save();
      c.translate(96, y);
      if (turn < 0) c.rotate(Math.PI);
      blocks.forEach((b, i) => {
        const top = 125 + i * H;
        c.fillStyle = b.color;
        c.fillRect(-68, top, 136, H - 14);
        c.save();
        c.translate(2, top + (H - 14) / 2);
        c.rotate(Math.PI / 2);
        c.fillStyle = "#ffffff";
        c.fillText(b.value, 0, 0, H - 40);
        c.restore();
      });
      c.restore();
    }
  });
  map.anisotropy = 8;
  return new THREE.MeshPhysicalMaterial({
    map, roughness: 0.5, sheen: 0.25, sheenRoughness: 0.4, side: THREE.DoubleSide,
  });
}

/** Kosa sirtiga o'yilgan yozuv: profilning bir bo'lagi ustidagi shaffof qatlam */
export function inscription(
  profile: P2[],
  arc: number,
  size: [number, number],
  draw: (write: (text: string, y: number, font: string) => void) => void,
): THREE.Mesh {
  const [w, h] = size;
  const map = canvasTexture(w, h, (c) => {
    c.textAlign = "center";
    c.textBaseline = "middle";
    draw((text, y, font) => {
      c.font = font;
      // Chuqurlik: pastida yorug' qirra, ustida soya
      c.fillStyle = "rgba(255,255,255,.8)";
      c.fillText(text, w / 2 + 2, y + 3, w * 0.98);
      c.fillStyle = "rgba(70,72,82,.62)";
      c.fillText(text, w / 2, y, w * 0.98);
    });
  });
  map.anisotropy = 8;
  const pts = smooth(profile, 12).map((p) => p.setX(p.x + 0.01));
  return new THREE.Mesh(
    new THREE.LatheGeometry(pts, 48, -arc / 2, arc),
    new THREE.MeshStandardMaterial({ map, transparent: true, metalness: 0.75, roughness: 0.4, depthWrite: false }),
  );
}

/** O'yib yozilgan kumush halqa. Ro'yxat berilsa, uning bandlari aylana bo'ylab teng taqsimlanadi */
export function engraved(lines: (string | string[])[], radius: number, height: number, font: string) {
  const w = 4096, h = Math.round((w * height) / (TAU * radius));
  const map = canvasTexture(w, h, (c) => {
    c.fillStyle = "#e4e6ea";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#34343a";
    c.textBaseline = "middle";
    c.textAlign = "center";
    const row = h / (lines.length + 0.5);
    lines.forEach((text, i) => {
      c.font = `600 ${row * 0.62}px ${font}`;
      const y = row * (i + 0.8);
      const items = Array.isArray(text) ? text : [text];
      const widest = Math.max(...items.map((t) => c.measureText(t).width));
      const n = items.length * Math.max(1, Math.floor(w / (widest + row * 0.9) / items.length));
      for (let k = 0; k < n; k++) c.fillText(items[k % items.length], (w * (k + 0.5)) / n, y, (w / n) * 0.9);
    });
  });
  map.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map, metalness: 1, roughness: 0.24 });
}

export const band = (r: number, y0: number, y1: number): Geo =>
  new THREE.CylinderGeometry(r, r, y1 - y0, 128, 1, true).rotateY(Math.PI).translate(0, (y0 + y1) / 2, 0);

