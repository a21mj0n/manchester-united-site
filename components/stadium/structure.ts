/** Tom, po'lat fermalar, fasadlar, maydon, tunnel va stadion atrofi. */
import * as THREE from "three";
import { fromTunnel, ringPath, RING, toTunnel, TUNNEL, type Part } from "./bowl";
import {
  Bars, Batch, brickTexture, canvasTexture, claddingTexture, glassTexture, label,
  roofTexture, type P3,
} from "./kit";

/** Kunduz/kech rejimida yorqinligi o'zgaradigan materiallar */
export interface Glow {
  mats: { mat: THREE.MeshLambertMaterial; day: number; night: number }[];
  labels: THREE.Material[];
}

const yE = (x: number) => 24 + (Math.abs(x) - 60) * 0.15;
const yN = (z: number) => 24 + (-z - 42) * 0.265;
const yS = (z: number) => 21 - (z - 42) * 0.03;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: P3, b: P3, t: number): P3 => [
  lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t),
];
const lambert = (o: THREE.MeshLambertMaterialParameters) =>
  new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, ...o });

/* =============================== MAYDON =============================== */

export function buildPitch(scene: THREE.Object3D, low: boolean, glow: Glow) {
  const S = low ? 14 : 24, W = 123, H = 84;
  const tex = canvasTexture(W * S, H * S, (c) => {
    c.scale(S, S);
    c.fillStyle = "#3c7d2c";
    c.fillRect(0, 0, W, H);
    // Katak shaklida o'rilgan maysa
    for (let i = 0; i < 18; i++)
      for (let j = 0; j < 10; j++) {
        c.fillStyle = ["#2f6f24", "#37792a", "#418533"][(i % 2) + (j % 2)];
        c.fillRect(9 + (i * 105) / 18, 8 + (j * 68) / 10, 105 / 18 + 0.05, 6.85);
      }
    for (let i = 0; i < (low ? 9000 : 26000); i++) {
      c.fillStyle = i % 2 ? "rgba(20,60,10,.16)" : "rgba(150,200,90,.1)";
      c.fillRect(Math.random() * W, Math.random() * H, 0.1, 0.22);
    }
    c.translate(W / 2, H / 2);
    c.strokeStyle = c.fillStyle = "#f3f7ee";
    c.lineWidth = 0.14;
    c.strokeRect(-52.5, -34, 105, 68);
    c.beginPath();
    c.moveTo(0, -34);
    c.lineTo(0, 34);
    c.stroke();
    const arc = (x: number, y: number, r: number, a = 0, b = Math.PI * 2, fill = false) => {
      c.beginPath();
      c.arc(x, y, r, a, b);
      if (fill) c.fill();
      else c.stroke();
    };
    arc(0, 0, 9.15);
    arc(0, 0, 0.2, 0, 7, true);
    for (const s of [-1, 1]) {
      c.strokeRect(s > 0 ? 36 : -52.5, -20.16, 16.5, 40.32);
      c.strokeRect(s > 0 ? 47 : -52.5, -9.16, 5.5, 18.32);
      arc(s * 41.5, 0, 0.18, 0, 7, true);
      const a = Math.acos(5.5 / 9.15);
      if (s > 0) arc(41.5, 0, 9.15, Math.PI - a, Math.PI + a);
      else arc(-41.5, 0, 9.15, -a, a);
      for (const t of [-1, 1]) {
        const st = s < 0 ? (t < 0 ? 0 : -Math.PI / 2) : t < 0 ? Math.PI / 2 : Math.PI;
        arc(s * 52.5, t * 34, 1, st, st + Math.PI / 2);
      }
    }
  });
  tex.anisotropy = 16;

  // Kosa ichi: qizg'ish yo'lak, ustida maysa
  const track = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 112).rotateX(-Math.PI / 2),
    new THREE.MeshLambertMaterial({ color: "#7d4a42" }),
  );
  track.position.y = 0.02;
  track.receiveShadow = true;
  scene.add(track);

  const s = new THREE.Shape();
  const hx = 57.2, hz = 38, r = 7;
  s.moveTo(-hx + r, -hz);
  s.lineTo(hx - r, -hz); s.quadraticCurveTo(hx, -hz, hx, -hz + r);
  s.lineTo(hx, hz - r); s.quadraticCurveTo(hx, hz, hx - r, hz);
  s.lineTo(-hx + r, hz); s.quadraticCurveTo(-hx, hz, -hx, hz - r);
  s.lineTo(-hx, -hz + r); s.quadraticCurveTo(-hx, -hz, -hx + r, -hz);
  const g = new THREE.ShapeGeometry(s, 8);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / W + 0.5, p.getY(i) / H + 0.5);
  g.rotateX(-Math.PI / 2);
  const grass = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex }));
  grass.position.y = 0.06;
  grass.receiveShadow = true;
  scene.add(grass);

  // Darvozalar, to'rlar, burchak bayroqlari
  const posts = new Bars(new THREE.MeshLambertMaterial({ color: "#ffffff", emissive: "#333333" }));
  const net: number[] = [];
  for (const sx of [-1, 1]) {
    const x = sx * 52.5, b = sx * 54.9, w = 3.66, h = 2.44;
    posts.add([x, 0, -w], [x, h, -w], 0.06);
    posts.add([x, 0, w], [x, h, w], 0.06);
    posts.add([x, h, -w], [x, h, w], 0.06);
    posts.add([b, 0, -w], [b, 0, w], 0.04);
    for (const z of [-w, w]) {
      posts.add([b, 0, z], [b, h * 0.9, z], 0.03);
      posts.add([x, 0, z], [b, 0, z], 0.04);
    }
    for (let i = 0; i <= 36; i++) {
      const z = -w + (i * 2 * w) / 36;
      net.push(x, h, z, b, h * 0.9, z, b, h * 0.9, z, b, 0, z);
    }
    for (let i = 0; i <= 12; i++) {
      const y = (i / 12) * h * 0.9, xx = lerp(x, b, i / 12), yy = lerp(h, h * 0.9, i / 12);
      net.push(b, y, -w, b, y, w, xx, yy, -w, xx, yy, w);
      for (const z of [-w, w]) net.push(x, y, z, b, y, z, xx, 0, z, xx, yy, z);
    }
    for (const z of [-34, 34]) posts.add([x, 0, z], [x, 1.5, z], 0.03);
  }
  posts.addTo(scene);
  const ng = new THREE.BufferGeometry();
  ng.setAttribute("position", new THREE.Float32BufferAttribute(net, 3));
  scene.add(new THREE.LineSegments(ng, new THREE.LineBasicMaterial({
    color: "#ffffff", transparent: true, opacity: 0.4,
  })));
  const flags = new Batch(lambert({ color: "#d81f26" }), false);
  for (const x of [-52.5, 52.5])
    for (const z of [-34, 34])
      flags.quad([x, 1.15, z], [x + 0.38, 1.15, z], [x + 0.38, 1.5, z], [x, 1.5, z]);
  flags.addTo(scene);

  // Maydon chetidagi taxtalar (homiysiz)
  const ad = canvasTexture(2048, 64, (c) => {
    c.fillStyle = "#b3141b";
    c.fillRect(0, 0, 2048, 64);
    c.fillStyle = "#fff";
    c.font = "900 40px Arial, sans-serif";
    c.textBaseline = "middle";
    ["THE THEATRE OF DREAMS", "OLD TRAFFORD", "RED DEVILS UZBEKISTAN"].forEach((t, i) =>
      c.fillText(t, 60 + i * 690, 34));
  }, [34, 0.95]);
  const adMat = lambert({ map: ad, emissiveMap: ad, emissive: 0xffffff, side: THREE.FrontSide });
  glow.mats.push({ mat: adMat, day: 0.15, night: 0.75 });
  const boards = new Batch(adMat, false);
  const backs = new Batch(lambert({ color: "#8f1519", side: THREE.BackSide }), false);
  // Janubda taxta yo'q: u yerda zaxira o'rindiqlari va texnik zona
  const ring: Part[] = [["W", 0, 1], ["NW", 0, 1], ["N", 0, 1], ["NE", 0, 1], ["E", 0, 1], ["SE", 0, 0.7]];
  let u = 0;
  for (const seg of ringPath(ring, -1.4, 10))
    for (let i = 0; i < seg.length - 1; i++) {
      const [ax, az] = seg[i + 1], [bx, bz] = seg[i];
      for (const b of [boards, backs])
        b.quad([bx, 0.05, bz], [ax, 0.05, az], [ax, 1, az], [bx, 1, bz], u);
      u += Math.hypot(ax - bx, az - bz);
    }
  boards.addTo(scene);
  backs.addTo(scene);
}

/* ========================== TOM VA FERMALAR ========================== */

export function buildRoof(scene: THREE.Object3D, glow: Glow) {
  const metal = roofTexture("#eef0f0", "#8d9598");
  const dull = roofTexture("#b4b2aa", "#4d4c48");
  const top = new Batch(lambert({ map: metal }));
  const clearMat = lambert({
    map: dull, transparent: true, opacity: 0.82, emissive: "#8a8880", emissiveMap: dull,
  });
  glow.mats.push({ mat: clearMat, day: 0.45, night: 0.03 });
  const clear = new Batch(clearMat);
  const under = new Batch(lambert({ map: roofTexture("#6b4a44", "#2a1c1a") }), false);
  const fascia = new Batch(lambert({ map: claddingTexture("#eceff0", "#cdd3d6") }), false);
  const white = new Bars(new THREE.MeshLambertMaterial({ color: "#f2f4f5" }));
  const grey = new Bars(new THREE.MeshLambertMaterial({ color: "#c3c9cd" }));
  const dark = new Bars(new THREE.MeshLambertMaterial({ color: "#565b5e" }));
  const U = 0.35; // ichki qoplama pastroqda

  /* Sharqiy va g'arbiy tomlar */
  for (const s of [-1, 1]) {
    const strip = (b: Batch, x0: number, x1: number, dy = 0) =>
      b.quad([s * x0, yE(x0) - dy, -46], [s * x0, yE(x0) - dy, 46],
        [s * x1, yE(x1) - dy, 46], [s * x1, yE(x1) - dy, -46]);
    strip(clear, 60, 86);
    strip(top, 86, 123);
    strip(under, 86, 123, U);
    for (let x = 64; x < 86; x += 5.5) dark.add([s * x, yE(x) - 0.3, -46], [s * x, yE(x) - 0.3, 46], 0.16);
    for (let z = -44; z <= 44; z += 8) dark.add([s * 60, yE(60) - 0.3, z], [s * 86, yE(86) - 0.3, z], 0.16);

    // Uchta katta oq ferma: tom ustidan orqaga o'tib, fasadga tushadi
    const outer: [number, number][] = [[63, 27.2], [76, 31], [90, 35.5], [104, 40], [116, 45], [126, 46.5], [132, 40], [131.5, 30], [127.4, 14.5]];
    const inner: [number, number][] = [[63, 25.3], [76, 27.3], [90, 29.4], [104, 31.4], [115, 34], [122, 35.5], [125, 33], [125.5, 26], [126.4, 14.5]];
    const n = s > 0 ? 9 : 8;
    for (const z of [-28, 0, 28]) {
      const secs = Array.from({ length: n }, (_, i): [P3, P3, P3, P3] => {
        const w = i > 6 ? 3.2 - (i - 6) * 0.9 : 3.2;
        const [ox, oy] = outer[i], [ix, iy] = inner[i];
        return [[s * ox, oy, z - w], [s * ox, oy, z + w], [s * ix, iy, z + w], [s * ix, iy, z - w]];
      });
      // Uzun oraliqlarni bo'lib, zichroq panjara
      const dense: typeof secs = [];
      secs.forEach((a, i) => {
        dense.push(a);
        const b = secs[i + 1];
        if (b) dense.push(a.map((p, k) => mix(p, b[k], 0.5)) as typeof a);
      });
      white.loft(dense, 0.34, 0.15);
    }
    // Fermalarni bog'lovchi ko'ndalang panjara
    for (const [x, y0, y1] of [[116, 36, 44.5], [127, 38, 45.5], [90, 30, 34]] as const)
      for (const [za, zb] of [[-24.8, -3.2], [3.2, 24.8]]) {
        white.add([s * x, y0, za], [s * x, y0, zb], 0.22);
        white.add([s * x, y1, za], [s * x, y1, zb], 0.22);
        for (let i = 0; i < 5; i++) {
          const a = lerp(za, zb, i / 5), b = lerp(za, zb, (i + 1) / 5);
          white.add([s * x, i % 2 ? y1 : y0, a], [s * x, i % 2 ? y0 : y1, b], 0.14);
        }
      }
    for (const z of [-45.5, 45.5]) {
      white.add([s * 61, yE(61) + 0.5, z], [s * 122, yE(122) + 0.8, z], 0.25);
      white.add([s * 116, 44.5, z > 0 ? 31.2 : -31.2], [s * 120, yE(120) + 0.5, z], 0.2);
      white.add([s * 126, 46, z > 0 ? 31.2 : -31.2], [s * 121, yE(121), z], 0.2);
    }
  }

  /* Shimoliy tom */
  const nStrip = (b: Batch, z0: number, z1: number, dy = 0) =>
    b.quad([-62, yN(z0) - dy, z0], [62, yN(z0) - dy, z0], [62, yN(z1) - dy, z1], [-62, yN(z1) - dy, z1]);
  nStrip(top, -42, -102);
  nStrip(under, -42, -102, U);
  for (let z = -48; z > -100; z -= 8) dark.add([-62, yN(z) - 0.6, z], [62, yN(z) - 0.6, z], 0.14);

  const topY = (z: number) => (z > -90 ? lerp(26, 52, (-44 - z) / 46) : lerp(52, 34, (-90 - z) / 21));
  const nodes = [-44, -51, -58, -66, -74, -82, -90, -97, -104, -111];
  const N = 16;
  for (let i = 0; i <= N; i++) {
    const x = -60 + i * 7.5;
    nodes.forEach((z, k) => {
      const base = k < 8 ? yN(z) + 0.7 : 33.5, t: P3 = [x, topY(z), z];
      if (k) grey.add([x, base, z], t, 0.12);
      const zn = nodes[k + 1];
      if (zn !== undefined) {
        const bn = k + 1 < 8 ? yN(zn) + 0.7 : 33.5;
        grey.add(t, [x, topY(zn), zn], 0.24);
        grey.add([x, base, z], [x, bn, zn], 0.18);
        grey.add(k < 6 ? t : [x, base, z], k < 6 ? [x, bn, zn] : [x, topY(zn), zn], 0.12);
      }
      if (i < N && k % 2 === 0) {
        grey.add(t, [x + 7.5, topY(z), z], 0.13);
        if (k > 1) grey.add(i % 2 ? t : [x, base, z], [x + 7.5, i % 2 ? base : topY(z), z], 0.1);
      }
    });
  }

  /* Shimoli-g'arb va shimoli-sharq burchaklari: chodirsimon tom va machta */
  for (const s of [-1, 1]) {
    const apex: P3 = [s * 97, 43, -79];
    const edge: P3[] = [];
    for (let i = 0; i <= 8; i++) {
      const z = lerp(-102, -44, i / 8);
      edge.push([s * 62, yN(z), z]);
    }
    for (let i = 0; i <= 8; i++) {
      const x = lerp(62, 122, i / 8);
      edge.push([s * x, yE(x), -46]);
    }
    const rim = cornerRim(s);
    for (let i = 0; i < rim.length; i++) edge.push([rim[i][0], lerp(33.3, 39.9, i / (rim.length - 1)), rim[i][1]]);
    for (let i = 0; i < edge.length; i++) {
      const a = edge[i], b = edge[(i + 1) % edge.length];
      for (let k = 0; k < 4; k++) {
        const a0 = mix(apex, a, k / 4), b0 = mix(apex, b, k / 4);
        const a1 = mix(apex, a, (k + 1) / 4), b1 = mix(apex, b, (k + 1) / 4);
        top.tri(a0, a1, b1); top.tri(a0, b1, b0);
        const dn = (p: P3): P3 => [p[0], p[1] - U, p[2]];
        under.tri(dn(a0), dn(a1), dn(b1)); under.tri(dn(a0), dn(b1), dn(b0));
        grey.add(a1, b1, 0.1);
      }
      if (i % 3 === 0) {
        // Machtadan tomga tortilgan fermalar
        const foot = mix(apex, a, 0.78), mast: P3 = [apex[0], 53, apex[2]];
        const mid = mix(mast, foot, 0.5), midLow = mix(apex, a, 0.39);
        white.add(mast, foot, 0.24);
        white.add(mid, midLow, 0.13);
        white.add(mast, midLow, 0.13);
        white.add(mid, [foot[0], foot[1], foot[2]], 0.13);
        white.add(apex, a, 0.18);
      }
    }
    for (const [dx, dz] of [[-2, -2], [2, -2], [2, 2], [-2, 2]])
      white.add([apex[0] + dx * 1.6, 42, apex[2] + dz * 1.6], [apex[0], 54, apex[2]], 0.28);
  }

  /* Janubiy past tom va uning burchaklari */
  clear.quad([-62, yS(42), 42], [62, yS(42), 42], [62, yS(82), 82], [-62, yS(82), 82]);
  under.quad([-62, yS(60) - U, 60], [62, yS(60) - U, 60], [62, yS(82) - U, 82], [-62, yS(82) - U, 82]);
  for (let x = -60; x <= 60; x += 6) {
    for (let k = 0; k < 8; k++) {
      const a = 43 + k * 4.75, b = a + 4.75;
      dark.add([x, 23.2, a], [x, 23.2, b], 0.13);
      dark.add([x, k % 2 ? 23.2 : 20.8, a], [x, k % 2 ? 20.8 : 23.2, b], 0.09);
    }
    if (x < 60) for (const z of [47, 57, 67, 77]) dark.add([x, 23.2, z], [x + 6, 23.2, z], 0.09);
  }
  for (const s of [-1, 1]) {
    const c: P3 = [s * 62, yS(42), 44];
    const rim = southRim(s);
    rim.forEach(([x, z], i) => {
      const a: P3 = [x, 18.5, z];
      dark.add([c[0], 22, c[2]], [x, 20, z], 0.13);
      dark.add(c, a, 0.13);
      const nx = rim[i + 1];
      if (!nx) return;
      const b: P3 = [nx[0], 18.5, nx[1]];
      clear.tri(c, a, b);
      for (const t of [0.35, 0.6, 0.85]) dark.add(mix(c, a, t), mix(c, b, t), 0.1);
    });
  }

  /* Tom qirrasidagi oq hoshiya va tribuna nomlari */
  const front = (a: [number, number], b: [number, number], y: number) => {
    fascia.quad([a[0], y - 1.5, a[1]], [b[0], y - 1.5, b[1]], [b[0], y + 0.9, b[1]], [a[0], y + 0.9, a[1]]);
    fascia.quad([a[0], y - 1.5, a[1]], [b[0], y - 1.5, b[1]],
      [b[0] * 1.015, y - 1.5, b[1] * 1.02], [a[0] * 1.015, y - 1.5, a[1] * 1.02]);
  };
  front([-60, -42], [60, -42], 24);
  front([60, -42], [60, 42], 24);
  front([-60, 42], [-60, -42], 24);
  front([60, 42], [-60, 42], 21);
  const name = (t: string, p: P3, n: [number, number]) =>
    scene.add(label(t, p, n, 1.7, { glow: glow.labels }));
  name("SIR ALEX FERGUSON STAND", [0, 23.8, -41.85], [0, 1]);
  name("STRETFORD END", [-59.85, 23.8, 0], [1, 0]);
  name("EAST STAND", [59.85, 23.8, 0], [-1, 0]);
  name("SIR BOBBY CHARLTON STAND", [0, 20.8, 41.85], [0, -1]);

  /* Projektorlar — hoshiya ostida */
  const lampMat = lambert({ color: "#ffffff", emissive: "#fff6e0" });
  glow.mats.push({ mat: lampMat, day: 0.25, night: 1.6 });
  const spots: P3[] = [];
  for (let x = -56; x <= 56; x += 4) spots.push([x, 22.2, -42.8], [x, 19.2, 42.8]);
  for (let z = -38; z <= 38; z += 4) spots.push([-60.8, 22.2, z], [60.8, 22.2, z]);
  const lamps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.34, 8, 6), lampMat, spots.length);
  spots.forEach((p, i) => lamps.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...p)));
  lamps.computeBoundingSphere();
  scene.add(lamps);

  [top, clear, under, fascia].forEach((b) => b.addTo(scene));
  [white, grey, dark].forEach((b) => b.addTo(scene));
}

/** Shimoliy burchaklarning tashqi qavariq chizig'i (sharq/g'arbdan shimolga) */
function cornerRim(s: number, grow = 0, n = 14): [number, number][] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * (Math.PI / 2);
    return [s * (62 + (60 + grow) * Math.cos(a) ** 0.92), -46 - (56 + grow) * Math.sin(a) ** 0.92];
  });
}
function southRim(s: number, grow = 0, n = 12): [number, number][] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * (Math.PI / 2);
    return [s * (62 + (41 + grow) * Math.cos(a)), 44 + (37 + grow) * Math.sin(a)];
  });
}

/* ============================== FASADLAR ============================== */

export function buildFacades(scene: THREE.Object3D, glow: Glow) {
  const brick = new Batch(lambert({ map: brickTexture() }));
  const slate = new Batch(lambert({ map: claddingTexture("#808b95", "#6d7781") }));
  const light = new Batch(lambert({ map: claddingTexture("#ccd2d5", "#b3babe") }));
  const red = new Batch(lambert({ color: "#cf1f1f" }));
  const dark = new Batch(lambert({ color: "#24272b" }));
  const whiteP = new Batch(lambert({ color: "#e9ebea" }));
  const gtex = glassTexture();
  const glassMat = lambert({ map: gtex, emissive: "#ffe2a8", emissiveMap: gtex });
  glow.mats.push({ mat: glassMat, day: 0.1, night: 1.5 });
  const glass = new Batch(glassMat);
  const winMat = lambert({ color: "#39444c", emissive: "#ffd591" });
  glow.mats.push({ mat: winMat, day: 0, night: 0.8 });
  const win = new Batch(winMat, false);
  const sign = (t: string, p: P3, n: [number, number], h: number, color = "#d81f26", bg?: string) =>
    scene.add(label(t, p, n, h, { color, bg, glow: glow.labels }));

  /* ---- East Stand: oyna devor, kulrang panellar, g'isht minora ---- */
  const bow = (z: number) => 123 + 4 * Math.cos((z / 24) * (Math.PI / 2));
  const arc: [number, number][] = [];
  for (let i = 0; i <= 14; i++) arc.push([bow(-24 + (i * 48) / 14), -24 + (i * 48) / 14]);
  dark.wall(arc, 0, 4.2);
  glass.wall(arc, 4.2, 18.5);
  whiteP.wall(arc.map(([x, z]) => [x + 0.15, z]), 18.5, 19.4);
  for (let i = 0; i < 14; i++) { // Kirish ustidagi soyabon va peshtoq tomi
    const [ax, az] = arc[i], [bx, bz] = arc[i + 1];
    whiteP.quad([ax, 4.2, az], [bx, 4.2, bz], [bx + 4, 4.5, bz], [ax + 4, 4.5, az]);
    whiteP.quad([ax, 19.4, az], [bx, 19.4, bz], [120, 19.4, bz], [120, 19.4, az]);
  }
  for (const s of [-1, 1]) {
    slate.box(122, 0, s * 28.5, 8, 18.5, 9);
    glass.box(122.3, 5, s * 28.5, 8, 12.5, 6.5);
    slate.box(120, 5, s * 38, 7, 14, 10.4);
    red.box(120, 4, s * 38, 7.1, 1.2, 10.4);
    brick.box(120, 0, s * 38, 7, 4, 10.4);
    for (const y of [8, 12, 16]) win.box(120.1, y, s * 38, 7.1, 1.1, 9.4);
    for (const z of [35, 38, 41]) red.box(120.2, 0, s * z, 7, 2.6, 1.6);
  }
  brick.box(119, 0, 47, 10, 23.5, 7.5);
  win.box(119.1, 5, 47, 10.1, 15, 1.4);
  win.box(119, 5, 47.1, 1.4, 15, 7.6);
  sign("EAST STAND", [124.2, 21.8, 47], [1, 0], 1.1, "#ffffff");
  sign("EAST STAND", [119, 21.8, 50.95], [0, 1], 1.3, "#ffffff");
  sign("MANCHESTER UNITED", [130.2, 21, 0], [1, 0], 3);

  for (const s of [-1, 1]) {
    // Yuqori yarusning ochiq orqa tomoni: ustunlar, qiya to'sinlar, tom hoshiyasi
    const X = (x: number) => s * x;
    slate.quad([X(112), 0, -46], [X(112), 0, 46], [X(112), 29, 46], [X(112), 29, -46]);
    light.quad([X(123), 29.5, -46], [X(123), 29.5, 46], [X(123), 34.2, 46], [X(123), 34.2, -46]);
    dark.quad([X(104.5), 24, -46], [X(104.5), 24, 46], [X(122), 30, 46], [X(122), 30, -46]);
    for (let z = -42; z <= 42; z += 7) {
      whiteP.box(X(121.5), 18.5, z, 0.6, 12, 0.6);
      light.quad([X(113), 19, z], [X(121.5), 27, z], [X(121.5), 29, z], [X(113), 23, z]);
    }
    light.quad([X(112), 18.6, -46], [X(112), 18.6, 46], [X(123.5), 18.6, 46], [X(123.5), 18.6, -46]);
    // Yon devorlar (gable)
    for (const z of s > 0 ? [46] : [46]) {
      light.quad([X(80), 13, z], [X(122), 13, z], [X(122), yE(122) + 0.6, z], [X(80), yE(80) + 0.6, z]);
      light.quad([X(96), 0, z], [X(122), 0, z], [X(122), 13, z], [X(96), 13, z]);
    }
  }

  /* ---- Stretford End tashqi devori ---- */
  slate.quad([-122, 0, -46], [-122, 0, 46], [-122, 18.6, 46], [-122, 18.6, -46]);
  brick.quad([-122.3, 0, -46], [-122.3, 0, 46], [-122.3, 5, 46], [-122.3, 5, -46]);
  for (const z of [-42, 42]) {
    brick.box(-121, 0, z, 9, 24, 8);
    win.box(-121.1, 5, z, 9.1, 15, 1.3);
  }
  for (const y of [7, 11, 15])
    for (let z = -33; z <= 33; z += 7.4) win.box(-122, y, z, 0.8, 1.6, 5.6);
  red.box(-122.5, 29.5, 0, 2.4, 5.4, 92);
  dark.box(-119, 34.2, 0, 8, 0.6, 92);
  for (const z of [-24, 0, 24]) red.box(-123, 0, z, 1.6, 3.4, 9);
  sign("STRETFORD END", [-123.8, 32.2, 0], [-1, 0], 2.8, "#ffffff");

  /* ---- Sir Alex Ferguson Stand fasadi ---- */
  light.quad([-62, 0, -100], [62, 0, -100], [62, 38.5, -100], [-62, 38.5, -100]);
  const towers = [-55, -33, -11, 11, 33, 55];
  for (const x of towers) {
    slate.box(x, 4, -103, 7, 18, 8);
    brick.box(x, 0, -103, 7.2, 4, 8.2);
    for (const y of [8.5, 13, 17.5]) whiteP.box(x, y, -103, 7.3, 0.35, 8.3);
    red.box(x, 22, -102.6, 8.4, 9, 9);
  }
  for (let i = 0; i < 5; i++) {
    const x = (towers[i] + towers[i + 1]) / 2, w = 15;
    brick.box(x, 0, -101, w, 5, 3);
    (i === 2 ? glass : whiteP).box(x, 5, -101, w, 15, 2.4);
    if (i !== 2) for (const y of [8, 12, 16]) dark.box(x, y, -101, w, 0.5, 2.6);
    red.box(x, 20, -101.4, w, 9.5, 4);
  }
  sign("SIR ALEX FERGUSON STAND", [0, 25, -103.6], [0, -1], 2, "#ffffff");

  /* ---- Shimoliy burchaklar: egri oyna va ikki "qanot" minora ---- */
  for (const s of [-1, 1]) {
    const rim = cornerRim(s, 0.4);
    const roofY = (i: number) => lerp(33.6, 40, i / 14);
    dark.wall(rim.map(([x, z]) => [x - s * 3, z + 3]), 0, 5);
    red.wall(rim, 5, 7.6);
    glass.wall(rim, 7.6, 18);
    slate.wall(rim, 18, 23.5);
    light.wall(rim, 23.5, roofY);
    for (let i = 0; i <= 14; i += 2) light.box(rim[i][0] - s * 0.6, 0, rim[i][1] + 0.6, 1, 5, 1);
    const n: [number, number] = [s * 0.72, -0.69];
    const spot = (i: number, y: number, t: string) => {
      const [x, z] = rim[i], [px, pz] = rim[i - 1], [qx, qz] = rim[i + 1];
      const l = Math.hypot(qx - px, qz - pz);
      const nn: [number, number] = [(s * -(qz - pz)) / l, (s * (qx - px)) / l];
      sign(t, [x + nn[0] * 0.9, y, z + nn[1] * 0.9], nn, 1.5, "#ffffff");
    };
    spot(s < 0 ? 12 : 3, 6.3, s < 0 ? "WELCOME TO OLD TRAFFORD" : "THE THEATRE OF DREAMS");
    spot(s < 0 ? 3 : 12, 6.3, s < 0 ? "THE THEATRE OF DREAMS" : "WELCOME TO OLD TRAFFORD");

    // Qanotlar: 45° yo'nalishda, yuqorisi qiya kesilgan
    const o: [number, number] = [s * 106.5, -88.5], t: [number, number] = [n[1] * s, -n[0] * s];
    const P = (out: number, side: number, y: number): P3 => [
      o[0] + n[0] * out - t[0] * side * s, y, o[1] + n[1] * out - t[1] * side * s,
    ];
    for (const k of [-1, 1]) {
      const a = k * 3, b = k * 8.5;
      const base = [P(-6, a, 0), P(6, a, 0), P(4, b, 0), P(-6, b, 0)];
      const high = [P(-6, a, 40), P(3.4, a, 47), P(1.6, b, 41), P(-6, b, 36)];
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        light.quad(base[i], base[j], high[j], high[i]);
      }
      light.tri(high[0], high[1], high[2]);
      light.tri(high[0], high[2], high[3]);
    }
    glass.quad(P(2.5, -3, 4), P(2.5, 3, 4), P(2, 3, 38), P(2, -3, 38));
    whiteP.quad(P(2, -3, 38), P(2, 3, 38), P(-6, 3, 39), P(-6, -3, 39));
  }

  /* ---- Sir Bobby Charlton Stand (temiryo'l tomoni) va past burchaklar ---- */
  brick.quad([-62, 0, 81], [62, 0, 81], [62, 13, 81], [-62, 13, 81]);
  whiteP.quad([-62, 13, 81], [62, 13, 81], [62, 20.4, 81], [-62, 20.4, 81]);
  for (let i = 0; i < 6; i++) {
    const x = -52 + i * 20.8;
    brick.box(x, 0, 82.5, 4.6, 16, 4.6);
    whiteP.box(x, 16, 82.5, 4.8, 7, 4.8);
    if (i < 5) {
      whiteP.box(x + 10.4, 12, 82.5, 13.5, 5.5, 4);
      win.box(x + 10.4, 13.6, 82.6, 12.6, 1.2, 4);
    }
  }
  for (const s of [-1, 1]) {
    const out = southRim(s, 1.2), low = southRim(s, 5);
    brick.wall(low, 0, 5.5);
    for (let i = 0; i < low.length - 1; i++)
      dark.quad([low[i][0], 5.5, low[i][1]], [low[i + 1][0], 5.5, low[i + 1][1]],
        [out[i + 1][0], 6, out[i + 1][1]], [out[i][0], 6, out[i][1]]);
    light.wall(out, 5.5, 11);
    red.wall(southRim(s, 2), 11, 15.4);
    slate.wall(out, 15.4, 18.6);
    const [tx, tz] = low[6];
    const r = Math.atan2(s, 1);
    slate.box(tx, 0, tz, 4, 9, 4, r);
    red.box(tx, 9, tz, 5.5, 7.5, 5.5, r);
    for (let i = 2; i < 5; i++) {
      const [x, z] = southRim(s, 5.3)[i];
      red.box(x, 0, z, 1, 2.8, 2.2, 0);
    }
  }
  slate.box(64, 0, 82, 9, 15, 7);
  slate.box(-64, 0, 82, 9, 15, 7);

  [brick, slate, light, red, dark, whiteP, glass, win].forEach((b) => b.addTo(scene));
}

/* ====================== ICHKI DEVORLAR VA TUNNEL ====================== */

export function buildInterior(scene: THREE.Object3D, glow: Glow) {
  const dark = new Batch(lambert({ color: "#2a2022" }), false);
  const red = new Batch(lambert({ color: "#c01a1e" }), false);
  const black = new Batch(lambert({ color: "#131315" }), false);
  const brick = new Batch(lambert({ map: brickTexture() }), false);
  const turf = new Batch(lambert({ color: "#3f6b2f" }), false);
  const boxMat = lambert({ color: "#3a2f2c", emissive: "#ffcf8a" });
  glow.mats.push({ mat: boxMat, day: 0.04, night: 0.55 });
  const boxes = new Batch(boxMat, false);

  const bannerTex = canvasTexture(4096, 64, (c) => {
    c.fillStyle = "#b5161b";
    c.fillRect(0, 0, 4096, 64);
    c.font = "900 40px Arial, sans-serif";
    c.textBaseline = "middle";
    ["THE FLOWERS OF MANCHESTER", "STRETFORD END", "THE THEATRE OF DREAMS", "ONE LOVE", "RED ARMY", "EUROPEAN CAPITAL OF TROPHIES"]
      .reduce((x, t, i) => {
        const w = c.measureText(t).width + 80;
        c.fillStyle = ["#111114", "#f2f2f0", "#b5161b"][i % 3];
        c.fillRect(x, 0, w, 64);
        c.fillStyle = i % 3 === 1 ? "#b5161b" : "#fff";
        c.fillText(t, x + 40, 34);
        return x + w + 30;
      }, 0);
  }, [86, 1.35]);
  const banner = new Batch(lambert({ map: bannerTex, emissiveMap: bannerTex, emissive: "#ffffff", emissiveIntensity: 0.12 }), false);

  const A = (w: number, d: number) => Math.asin(w / (9 + d)) / (Math.PI / 2);
  const along = (parts: Part[], d: number, f: (seg: [number, number][]) => void) =>
    ringPath(parts, d, 20).forEach(f);
  const level = (parts: (d: number) => Part[], d: number, y: number, back: number) => {
    let u = 0;
    along(parts(d), d, (s) => {
      for (let i = 0; i < s.length - 1; i++) {
        const [ax, az] = s[i], [bx, bz] = s[i + 1];
        banner.quad([ax, y - 0.15, az], [bx, y - 0.15, bz], [bx, y + 1.2, bz], [ax, y + 1.2, az], u);
        u += Math.hypot(bx - ax, bz - az);
      }
    });
    const f = ringPath(parts(d), d, 20), b = ringPath(parts(back), back, 20);
    f.forEach((s, k) => {
      for (let i = 0; i < s.length - 1; i++) {
        const o = b[k];
        dark.quad([s[i][0], y - 0.15, s[i][1]], [s[i + 1][0], y - 0.15, s[i + 1][1]],
          [o[i + 1][0], y - 0.15, o[i + 1][1]], [o[i][0], y - 0.15, o[i][1]]);
      }
    });
  };
  const second = (d: number): Part[] => [
    ["SW", 1 - A(14.5, d), 1], ["W", 0, 1], ["NW", 0, 1], ["N", 0, 1], ["NE", 0, 1], ["E", 0, 1], ["SE", 0, A(14.5, d)],
  ];
  const third = (d: number): Part[] => [["NW", 1 - A(12, d), 1], ["N", 0, 1], ["NE", 0, A(12, d)]];
  level(second, 22.9, 13.5, 26);
  level(third, 36.9, 25, 40);
  along(second(25.6), 25.6, (s) => boxes.wall(s, 11, 13.6));
  along(third(38.6), 38.6, (s) => boxes.wall(s, 21, 25.1));

  // Yuqori qatorlar ortidagi devorlar
  const sides = (d: number): Part[] => [
    ["SW", 1 - A(14.5, d), 1], ["W", 0, 1], ["NW", 0, 1 - A(12, d)], ["NE", A(12, d), 1], ["E", 0, 1], ["SE", 0, A(14.5, d)],
  ];
  along(sides(44), 44, (s) => dark.wall(s, 0, 29.5));
  along(third(51), 51, (s) => dark.wall(s, 0, 36.6));
  const southBack = (d: number): Part[] => [["SE", 1 - A(12, d), 1], ["S", 0, 1], ["SW", 0, A(12, d)]];
  along(southBack(32.2), 32.2, (s) => {
    dark.wall(s, 0, 14.2);
    boxes.wall(s, 14.2, 16.4);
    dark.wall(s, 16.4, 20);
  });
  along([["SE", 0, 1 - A(12, 25.2)], ["SW", A(12, 25.2), 1]], 25.2, (s) => {
    boxes.wall(s, 11, 13.4);
    dark.wall(s, 13.4, 18.4);
  });
  // Yon devorning kosaga qaragan pastki qismi
  for (const s of [-1, 1])
    dark.quad([s * 81, 11, 45.6], [s * 103, 11, 45.6], [s * 103, 28, 45.6], [s * 81, 26, 45.6]);

  /* Zaxira o'rindiqlari oldidagi to'siq va texnik zona kirish joyi */
  for (const s of [-1, 1]) {
    brick.box(s * 6.9, 0, 39.7, 10.8, 1.5, 0.5);
    black.box(s * 6.9, 0.1, 39.6, 10, 1.25, 0.5);
  }
  scene.add(label("MEZBONLAR", [-6.9, 0.8, 39.3], [0, -1], 0.5, { color: "#ffffff", glow: glow.labels }));
  scene.add(label("MEHMONLAR", [6.9, 0.8, 39.3], [0, -1], 0.5, { color: "#ffffff", glow: glow.labels }));

  /* O'yinchilar tunneli */
  const H = TUNNEL.height, W = TUNNEL.half, L = TUNNEL.length, M = -2.4;
  const q = (al: number, si: number, y: number): P3 => {
    const [x, z] = fromTunnel(al, si);
    return [x, y, z];
  };
  const slab = (b: Batch, a0: number, a1: number, s0: number, s1: number, y: number) =>
    b.quad(q(a0, s0, y), q(a0, s1, y), q(a1, s1, y), q(a1, s0, y));
  const side = (b: Batch, s: number, a0: number, a1: number, y0: number, y1: number) =>
    b.quad(q(a0, s, y0), q(a1, s, y0), q(a1, s, y1), q(a0, s, y1));
  const tRedMat = lambert({ color: "#d3161c", emissive: "#d3161c" });
  glow.mats.push({ mat: tRedMat, day: 0.42, night: 0.42 });
  const tRed = new Batch(tRedMat, false);
  const tTurfMat = lambert({ color: "#55803a", emissive: "#55803a", emissiveIntensity: 0.35 });
  const tTurf = new Batch(tTurfMat, false);
  const led = new Batch(new THREE.MeshBasicMaterial({ color: "#ffffff", side: THREE.DoubleSide }), false);

  slab(turf, M - 2.5, 0, -W, W, 0.075);
  slab(tTurf, 0, L, -W, W, 0.075);
  slab(black, M, L, -W - 0.5, W + 0.5, H);
  for (const s of [-1, 1]) {
    side(tRed, s * W, M, L, 0.35, H);
    side(black, s * (W - 0.02), M, L, 0.05, 0.35);
    side(red, s * (W + 0.9), M, 9.5, 0, H + 0.35); // tashqi yuzasi (tribuna tomondan)
    black.quad(q(M, s * W, 0), q(M, s * (W + 0.9), 0), q(M, s * (W + 0.9), H + 0.35), q(M, s * W, H + 0.35));
    slab(red, M, 9.5, s * W, s * (W + 0.9), H + 0.35);
  }
  slab(red, M, 9.5, -W - 0.9, W + 0.9, H + 0.35);
  red.quad(q(M, -W, H - 0.45), q(M, W, H - 0.45), q(M, W, H + 0.35), q(M, -W, H + 0.35));
  tRed.quad(q(L, -W, 0), q(L, W, 0), q(L, W, H), q(L, -W, H));

  // Shiftdagi zigzag yoritgich
  const strip = (a: [number, number], b: [number, number]) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), o = 0.06;
    const px = (-(b[1] - a[1]) / l) * o, py = ((b[0] - a[0]) / l) * o;
    led.quad(q(a[0] + px, a[1] + py, H - 0.03), q(b[0] + px, b[1] + py, H - 0.03),
      q(b[0] - px, b[1] - py, H - 0.03), q(a[0] - px, a[1] - py, H - 0.03));
  };
  for (let a = 1; a < L - 2; a += 4)
    for (const s of [-1, 1]) {
      strip([a, s * 1.5], [a + 2, s * 0.6]);
      strip([a + 2, s * 0.6], [a + 4, s * 1.5]);
    }
  // Kiyinish xonalari eshiklari
  for (const s of [-1, 1]) {
    side(black, s * (W - 0.04), 20, 23.5, 0.05, 2.7);
    side(tRed, s * (W - 0.06), 20.4, 23.1, 0.05, 2.35);
    for (const a of [19.85, 23.55]) side(led, s * (W - 0.05), a, a + 0.1, 0.05, 2.75);
  }
  // Yozuvlar: devor normali tunnel o'qiga qarab
  const K = Math.SQRT1_2;
  const wallText = (t: string, al: number, s: number, y: number, h: number, color: string) => {
    const [x, z] = fromTunnel(al, s * (W - 0.07));
    scene.add(label(t, [x, y, z], [-s * K, -s * K], h, { color, glow: glow.labels }));
  };
  wallText("UNITED", 12, 1, 1.6, 2, "#1a0506");
  wallText("UNITED", 12, -1, 1.6, 2, "#1a0506");
  wallText("MEZBONLAR", 21.75, 1, 2.52, 0.28, "#ffffff");
  wallText("MEHMONLAR", 21.75, -1, 2.52, 0.28, "#ffffff");
  const [bx, bz] = fromTunnel(1, 0);
  black.quad(q(1.1, -W, 2.75), q(1.1, W, 2.75), q(1.1, W, H), q(1.1, -W, H));
  scene.add(label("THE THEATRE OF DREAMS", [bx - 0.14, 3, bz + 0.14], [-K, K], 0.42, { color: "#ff3b3b", glow: glow.labels }));
  const [ox, oz] = fromTunnel(M - 0.06, 0);
  scene.add(label("OLD TRAFFORD", [ox, H - 0.05, oz], [K, -K], 0.6, { color: "#ffffff", glow: glow.labels }));

  [dark, red, black, brick, turf, boxes, banner, tRed, tTurf, led].forEach((b) => b.addTo(scene));
}

/* ========================= STADION ATROFI ========================= */

export function buildSurroundings(scene: THREE.Object3D, low: boolean, glow: Glow) {
  const ground = (color: string) => new Batch(lambert({ color }), false);
  const base = ground("#5f7350"), asphalt = ground("#63666a"), road = ground("#4b4e52");
  const paving = ground("#a06a56"), lines = ground("#c9cbc8"), ballast = ground("#75695e");
  const water = ground("#2f4650");

  base.flat(-900, -900, 900, 900, -0.5);
  asphalt.flat(-250, -230, 290, 93, -0.1);
  road.flat(-900, 178, 900, 188, -0.12);
  road.flat(206, -900, 216, 900, 0.02);
  ballast.flat(-900, 96, 900, 110, -0.02);
  paving.flat(112, -62, 198, 78, 0.0);
  for (const z of [99, 101, 105, 107]) lines.flat(-900, z - 0.08, 900, z + 0.08, 0.12);
  // Bridgewater kanali: shimol tomonda diagonal
  const canal = (b: Batch, o: number, w: number, y: number) =>
    b.quad([-900, y, -200 - o], [900, y, -100 - o], [900, y, -100 - o - w], [-900, y, -200 - o - w]);
  canal(base, -3, 24, 0.0);
  canal(water, 0, 15, 0.08);

  // Haykal atrofidagi to'p naqshli maydoncha
  const ball = canvasTexture(512, 512, (c) => {
    c.translate(256, 256);
    c.fillStyle = "#d9c8a4";
    c.beginPath();
    c.arc(0, 0, 254, 0, 7);
    c.fill();
    c.strokeStyle = "#9d7b63";
    c.lineWidth = 3;
    const pent = (x: number, y: number, r: number, rot: number) => {
      c.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = rot + (i * Math.PI * 2) / 5;
        c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      c.closePath();
      c.fillStyle = "#9c4632";
      c.fill();
      c.stroke();
    };
    c.save();
    c.beginPath();
    c.arc(0, 0, 252, 0, 7);
    c.clip();
    pent(0, 0, 62, -Math.PI / 2);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      c.beginPath();
      c.moveTo(Math.cos(a) * 62, Math.sin(a) * 62);
      c.lineTo(Math.cos(a) * 160, Math.sin(a) * 160);
      c.stroke();
      pent(Math.cos(a) * 218, Math.sin(a) * 218, 62, a + Math.PI);
    }
    c.restore();
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(17, 48).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: ball }));
  disc.position.set(158, 0.09, 0);
  disc.receiveShadow = true;
  scene.add(disc);
  buildStatue(scene);

  // Avtoturargohlar
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const cars: { x: number; z: number; r: number }[] = [];
  const park = (x0: number, z0: number, x1: number, z1: number, fill: number) => {
    for (let z = z0; z < z1; z += 15)
      for (let x = x0; x < x1; x += 2.6) {
        lines.flat(x - 0.06, z, x + 0.06, z + 4.8, -0.03);
        if (rnd() < fill) cars.push({ x: x + 1.3, z: z + 2.4, r: 0 });
      }
  };
  park(-240, -100, -150, 80, 0.35);
  park(-110, -145, 80, -122, 0.4);
  park(222, -90, 285, 85, 0.45);
  const paint = ["#d8dadb", "#22262b", "#8a8f94", "#a3201f", "#2d4f7c", "#f2f2f0", "#4b5157"].map((c) => new THREE.Color(c));
  const carMesh = (g: THREE.BufferGeometry, mat: THREE.Material, tint: boolean) => {
    const m = new THREE.InstancedMesh(g, mat, cars.length);
    cars.forEach((c, i) => {
      m.setMatrixAt(i, new THREE.Matrix4().makeTranslation(c.x, 0, c.z));
      if (tint) m.setColorAt(i, paint[(i * 5 + ((i / 3) | 0)) % paint.length]);
    });
    m.computeBoundingSphere();
    scene.add(m);
  };
  carMesh(new THREE.BoxGeometry(1.8, 0.75, 4.3).translate(0, 0.65, 0), new THREE.MeshLambertMaterial(), true);
  carMesh(new THREE.BoxGeometry(1.55, 0.55, 2.2).translate(0, 1.25, 0.1), new THREE.MeshLambertMaterial({ color: "#1d2429" }), false);

  // Janubdagi qator uylar
  const houses = new Batch(lambert({ map: brickTexture() })), roofs = ground("#4c4a4c");
  const litMat = lambert({ color: "#6e7d86", emissive: "#ffc873" });
  glow.mats.push({ mat: litMat, day: 0, night: 0.8 });
  const lit = new Batch(litMat, false);
  for (const z of [160, 206, 240, 274])
    for (let x = -260; x < 260; x += 46) {
      houses.box(x, 0, z, 40, 6, 9);
      roofs.quad([x - 20, 6, z + 4.8], [x + 20, 6, z + 4.8], [x + 20, 9, z], [x - 20, 9, z]);
      roofs.quad([x + 20, 6, z - 4.8], [x - 20, 6, z - 4.8], [x - 20, 9, z], [x + 20, 9, z]);
      for (let i = -3; i <= 3; i++)
        for (const y of [1.2, 4]) if (rnd() < 0.7) lit.box(x + i * 5.6, y, z, 1.3, 1.3, 9.15);
    }
  // Trafford Park omborlari
  const sheds = new Batch(lambert({ map: claddingTexture("#b9bfc2", "#9fa6aa") }));
  for (const [x, z, w, d, h] of [[-190, -270, 90, 50, 9], [-60, -260, 110, 46, 10], [90, -220, 70, 60, 12], [230, -230, 60, 80, 14], [330, -60, 70, 50, 20], [330, 60, 60, 60, 12], [-330, -60, 80, 120, 10]])
    sheds.box(x, 0, z, w, h, d);

  // Daraxtlar
  const trees: THREE.Matrix4[] = [];
  const tree = (x: number, z: number) => {
    const s = 2.6 + rnd() * 2.6;
    trees.push(new THREE.Matrix4().compose(
      new THREE.Vector3(x, s * 0.95, z), new THREE.Quaternion(), new THREE.Vector3(s, s * 1.15, s)));
  };
  const T = low ? 0.5 : 1;
  for (let i = 0; i < 260 * T; i++) tree(-330 + rnd() * 660, 116 + rnd() * 30);
  for (let i = 0; i < 160 * T; i++) {
    const x = -300 + rnd() * 600;
    tree(x, -150 + x * 0.0555 + 4 - 4 + rnd() * 5 + 5.5);
  }
  for (let i = 0; i < 320 * T; i++) {
    const a = rnd() * Math.PI * 2, r = 400 + rnd() * 320;
    tree(Math.cos(a) * r, Math.sin(a) * r);
  }
  const leaf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial(), trees.length);
  const green = new THREE.Color();
  trees.forEach((m, i) => {
    leaf.setMatrixAt(i, m);
    leaf.setColorAt(i, green.setHSL(0.26 + rnd() * 0.05, 0.34, 0.2 + rnd() * 0.1));
  });
  leaf.computeBoundingSphere();
  scene.add(leaf);

  // Ko'cha chiroqlari va qizil to'siqlar
  const poles = new Bars(new THREE.MeshLambertMaterial({ color: "#9aa0a4" }));
  const bulbMat = lambert({ color: "#fff4da", emissive: "#ffcf86" });
  glow.mats.push({ mat: bulbMat, day: 0, night: 1.8 });
  const bulbs = new Batch(bulbMat, false);
  for (const [x, z] of [[186, -50], [186, -20], [186, 20], [186, 50], [150, 60], [150, -56], [-146, -60], [-146, 0], [-146, 60], [-60, -116], [0, -116], [60, -116]]) {
    poles.add([x, 0, z], [x, 9, z], 0.12);
    bulbs.box(x, 8.9, z, 1.1, 0.25, 0.5);
  }
  poles.addTo(scene);
  const bollards = new Batch(lambert({ color: "#d4302a" }), false);
  for (let z = -56; z <= 74; z += 4) bollards.box(194, 0, z, 0.3, 1.1, 0.3);

  [base, asphalt, road, ballast, paving, lines, water, houses, roofs, lit, sheds, bulbs, bollards]
    .forEach((b) => b.addTo(scene));
}

/** "United Trinity" haykalining soddalashtirilgan silueti */
function buildStatue(scene: THREE.Object3D) {
  const stone = new Batch(new THREE.MeshLambertMaterial({ color: "#3a4144", side: THREE.DoubleSide }));
  stone.box(171, 0, 0, 2.6, 2.6, 5.4);
  stone.addTo(scene);
  const bronze = new THREE.MeshLambertMaterial({ color: "#7d6350" });
  const limbs = new Bars(bronze);
  const X = 171, Y = 2.6;
  [-1.15, 0, 1.15].forEach((z, i) => {
    const h = i === 1 ? 0.1 : 0;
    limbs.add([X, Y, z - 0.22], [X, Y + 1.05, z - 0.12], 0.13);
    limbs.add([X, Y, z + 0.22], [X, Y + 1.05, z + 0.12], 0.13);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.29, 0.6, 4, 10), bronze);
    torso.position.set(X, Y + 1.5 + h, z);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), bronze);
    head.position.set(X, Y + 2.3 + h, z);
    scene.add(torso, head);
  });
  limbs.add([X, Y + 1.85, -1.15], [X - 0.1, Y + 1.95, 0], 0.1);
  limbs.add([X, Y + 1.95, 0], [X - 0.1, Y + 1.85, 1.15], 0.1);
  limbs.add([X, Y + 1.95, 0.25], [X, Y + 2.9, 0.75], 0.09); // ko'tarilgan qo'l
  limbs.add([X, Y + 1.85, -1.4], [X, Y + 1.2, -1.6], 0.09);
  limbs.add([X, Y + 1.85, 1.4], [X, Y + 1.2, 1.5], 0.09);
  limbs.addTo(scene);
}

export { toTunnel, RING };
