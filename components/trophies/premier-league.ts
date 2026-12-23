import * as THREE from "three";

import { canvasTexture } from "@/components/stadium/kit";
import {
  blob, cornered, engraved, flute, gold, handle, inscription, join, mirror, ribbon, satin, silver,
  TAU, tube, turn, years, type Fonts, type Geo, type P2,
} from "./forge";

/** Yashil malaxit tosh */
function malachite() {
  const map = canvasTexture(1024, 256, (c) => {
    c.fillStyle = "#073a27";
    c.fillRect(0, 0, 1024, 256);
    const tones = ["#06301f", "#0d5237", "#083d29", "#187a53", "#042a1b", "#0f6242"];
    // Malaxit naqshi: bir markazli to'lqinli halqalar
    for (const [cx, cy, R] of [[120, 60, 190], [390, 200, 230], [640, 40, 210], [890, 170, 220], [1100, 40, 160]])
      for (let r = R, i = 0; r > 4; r -= 7 + (i % 3) * 3, i++) {
        c.beginPath();
        for (let a = 0; a <= 64; a++) {
          const t = (a / 64) * TAU, k = r * (1 + 0.09 * Math.sin(3 * t + cx) + 0.05 * Math.sin(7 * t + cy));
          c.lineTo(cx + Math.cos(t) * k * 1.25, cy + Math.sin(t) * k * 0.8);
        }
        c.fillStyle = tones[i % tones.length];
        c.fill();
      }
  });
  return new THREE.MeshPhysicalMaterial({ map, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 });
}

/** Tojli sher: yuzi +x tomonga, old panjasi to'p ustida (to'p alohida). Oyog'i y = 0 da */
function lion(): Geo {
  const parts: Geo[] = [
    blob(-0.05, 0.355, 0, 0.35, 0.125, 0.1, 0.08),
    blob(0.18, 0.4, 0, 0.15, 0.16, 0.12, 0.2),
    blob(-0.28, 0.32, 0, 0.17, 0.13, 0.102),
    // Orqa oyoqlar
    ...[0.06, -0.06].flatMap((z, i) => {
      const x = -0.32 - i * 0.1;
      return [
        blob(x, 0.24, z, 0.085, 0.12, 0.055, 0.3),
        tube([[x - 0.03, 0.18, z], [x - 0.08, 0.1, z], [x - 0.04, 0.02, z]], 0.032, 10),
        blob(x + 0.01, 0.022, z, 0.065, 0.026, 0.04),
      ];
    }),
    // Tayanch old oyoq va to'pdagi panja
    tube([[0.2, 0.34, -0.06], [0.21, 0.18, -0.06], [0.18, 0.02, -0.06]], 0.042, 10),
    blob(0.22, 0.022, -0.06, 0.065, 0.026, 0.045),
    tube([[0.24, 0.36, 0.05], [0.37, 0.26, 0.05], [0.52, 0.22, 0.03]], 0.044, 12),
    blob(0.57, 0.212, 0.02, 0.07, 0.03, 0.05),
    // Bosh
    blob(0.345, 0.575, 0, 0.092, 0.085, 0.078),
    blob(0.435, 0.555, 0, 0.062, 0.036, 0.05),
    blob(0.415, 0.505, 0, 0.05, 0.022, 0.04),
    blob(0.49, 0.572, 0, 0.018, 0.018, 0.026),
    // S shaklidagi dum
    tube([[-0.4, 0.36, 0], [-0.55, 0.3, 0], [-0.64, 0.38, 0], [-0.54, 0.47, 0], [-0.38, 0.5, 0], [-0.33, 0.58, 0], [-0.42, 0.65, 0], [-0.56, 0.62, 0]], 0.022, 44),
    blob(-0.6, 0.62, 0, 0.075, 0.034, 0.03, 0.2),
    blob(-0.62, 0.65, 0, 0.05, 0.022, 0.024, -0.5),
    // Kichik toj
    new THREE.CylinderGeometry(0.072, 0.062, 0.06, 16).translate(0.3, 0.665, 0),
  ];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU, x = 0.3 + Math.cos(a) * 0.068, z = Math.sin(a) * 0.068;
    parts.push(
      new THREE.ConeGeometry(0.024, 0.075, 6).translate(x, 0.715, z),
      blob(x, 0.752, z, 0.015, 0.015, 0.015),
    );
  }
  // Yol: yuzdan orqaga to'lqinlanib tushgan tutamlar
  for (let ring = 0; ring < 5; ring++) {
    const n = 10 + ring, back = ring * 0.052, r = 0.085 + ring * 0.018;
    for (let i = 0; i < n; i++) {
      const a = ((i + (ring % 2) / 2) / n) * TAU;
      parts.push(
        blob(0, 0, 0, 0.075, 0.026, 0.024).rotateZ(0.42).translate(-0.05, r, 0).rotateX(a)
          .translate(0.31 - back, 0.56 - back * 0.9, 0),
      );
    }
  }
  return join(parts);
}

/** Tepasi arrasimon oltin tasma: past va baland joylari orasida n ta uch */
function zigzag(n: number, low: number, high: number, r: (y: number) => number): Geo {
  const S = n * 16, R = 14, pos: number[] = [], idx: number[] = [];
  const topAt = (i: number) => {
    const t = ((i / S) * n) % 1;
    return low + (high - low) * Math.abs(1 - 2 * t);
  };
  // Ikki yuzasi: tashqi va ichki
  for (const inner of [0, 1]) {
    const start = pos.length / 3;
    for (let j = 0; j <= R; j++)
      for (let i = 0; i <= S; i++) {
        const y = (topAt(i) * j) / R, k = r(y) - inner * 0.035, a = (i / S) * TAU;
        pos.push(Math.sin(a) * k, y, Math.cos(a) * k);
      }
    for (let j = 0; j < R; j++)
      for (let i = 0; i < S; i++) {
        const a = start + j * (S + 1) + i, b = a + S + 1;
        if (inner) idx.push(a, b, a + 1, a + 1, b, b + 1);
        else idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // Qirradagi hoshiya
  const edge: THREE.Vector3[] = [];
  for (let i = 0; i < n * 2; i++) {
    const y = i % 2 ? low : high, a = (i / (n * 2)) * TAU, k = r(y) - 0.017;
    edge.push(new THREE.Vector3(Math.sin(a) * k, y, Math.cos(a) * k));
  }
  const rims = edge.map((p, i) => {
    const q = edge[(i + 1) % edge.length], mid = p.clone().add(q).multiplyScalar(0.5);
    const flat = Math.hypot(mid.x, mid.z), want = r(mid.y) - 0.017;
    mid.x *= want / flat;
    mid.z *= want / flat;
    return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p, mid.multiplyScalar(2).sub(p.clone().add(q).multiplyScalar(0.5)), q), 10, 0.026, 6);
  });
  return join([g, ...rims]);
}

function crown(): Geo {
  const flare = (y: number) => 0.76 + 0.29 * (y / 1.07) ** 1.25;
  const parts: Geo[] = [
    turn([
      [[0.74, 0], [0.81, 0.03], [0.76, 0.07]], [[0.755, 0.07], [0.765, 0.24]],
      [[0.765, 0.24], [0.82, 0.275], [0.77, 0.31]], [[0.77, 0.31], [0.7, 0.3], [0.7, 0.02]],
    ]),
    zigzag(8, 0.56, 1.07, flare).translate(0, 0.28, 0),
    zigzag(8, 0.1, 0.5, (y) => flare(y) + 0.045).translate(0, 0.28, 0),
  ];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    parts.push(
      blob(0, 1.45, flare(1.07) + 0.015, 0.1, 0.1, 0.1).rotateY(a),
      new THREE.CylinderGeometry(0.065, 0.075, 0.03, 5).rotateX(Math.PI / 2).translate(0, 0.155, 0.775).rotateY(a),
      new THREE.CylinderGeometry(0.03, 0.035, 0.03, 5).rotateX(Math.PI / 2).translate(0, 0.155, 0.772).rotateY(a + TAU / 16),
    );
  }
  return join(parts);
}

/** Premer-liga kubogi */
export function premierLeague({ text, display }: Fonts): THREE.Group {
  const g = new THREE.Group();
  const add = (geo: Geo, m: THREE.Material) => g.add(new THREE.Mesh(geo, m));
  const ag = silver(), au = gold(), stone = malachite();

  // Poydevor: malaxit, g'oliblar o'yilgan qiya kumush, yana malaxit halqa
  add(turn([[[0, 0], [1.2, 0]], [[1.2, 0], [1.36, 0.1], [1.33, 0.27]], [[1, 0.66], [0.96, 0.76]]]), stone);
  add(turn([[[1.31, 0.27], [1, 0.66]]]), engraved(
    ["MANCHESTER UNITED", years("premer-liga").slice(0, 7).join("   "), years("premer-liga").slice(7).join("   ")], 1.16, 0.5, text,
  ));
  add(turn([
    [[1.33, 0.26], [1.35, 0.29], [1.3, 0.3]], [[1.01, 0.64], [1.02, 0.67], [0.98, 0.68]],
    [[0.96, 0.76], [0.97, 0.79], [0.92, 0.81]], [[0.92, 0.81], [0.66, 0.97], [0.5, 1.05]],
    [[0.5, 1.05], [0.51, 1.09], [0.45, 1.12]], [[0.45, 1.12], [0.4, 1.19], [0.3, 1.24]],
    [[0.3, 1.24], [0.26, 1.3], [0.27, 1.38]],
  ]), ag);

  const body: P2[] = [[0.27, 1.38], [0.36, 1.7], [0.52, 2.2], [0.7, 2.85], [0.85, 3.5], [0.96, 4.15], [1.01, 4.65], [1, 5.02]];
  add(turn([
    body,
    [[1, 5.02], [1.02, 5.05], [0.97, 5.09]], [[0.97, 5.09], [0.96, 5.18], [0.93, 5.23]],
    [[0.93, 5.23], [0.95, 5.26], [0.89, 5.3]], [[0.89, 5.3], [0.86, 5.38], [0.8, 5.42]],
    [[0.8, 5.42], [0.81, 5.45], [0.7, 5.49], [0.6, 5.52]],
    [[0.6, 5.52], [0.62, 5.56], [0.57, 5.6]], [[0.57, 5.6], [0.55, 5.72]],
    [[0.59, 6.1], [0.61, 6.14], [0.6, 6.18]],
    [[0.6, 6.18], [0.68, 6.22], [0.86, 6.27]], [[0.86, 6.27], [0.88, 6.3], [0.84, 6.33]], [[0.84, 6.33], [0.7, 6.37], [0, 6.37]],
  ], 128), ag);
  // Bo'ynidagi tik panellar
  add(flute([[0.55, 5.72], [0.555, 5.9], [0.59, 6.1]], 30, () => 0.022), ag);
  g.add(inscription([[0.85, 3.5], [0.96, 4.15], [1.01, 4.65]], 1.9, [1280, 800], (write) => {
    write("PREMIER", 330, `700 175px ${text}`);
    write("LEAGUE", 505, `700 175px ${text}`);
  }));

  // To'g'ri burchakli ramka-dasta va sherlar turadigan tokcha
  const frame = handle(cornered([[0.55, 6.2], [2.05, 6.2], [2.05, 3.3], [0.24, 1.3]], 0.05), () => 0.15, () => 0.05, 260, 0.25);
  const shelf = handle([[0.85, 5.44], [1.4, 5.44], [2.05, 5.44]], () => 0.1, () => 0.045, 30, 0.25);
  add(join([frame, shelf, mirror(frame), mirror(shelf)]), ag);
  // Ramka ichiga sig'ishi uchun sher biroz pastroq; to'p dumaloq qoladi
  const cat = join([
    lion().scale(0.98, 0.79, 0.98).translate(-1.34, 5.52, 0),
    blob(-0.78, 5.605, 0, 0.085, 0.085, 0.085),
  ]);
  add(join([crown().translate(0, 6.35, 0), cat, mirror(cat)]), au);

  // Klub rangidagi lentalar: qizil, oq, qora
  const club = "MANCHESTER UNITED";
  const sets: [number, number, THREE.Material][] = [
    [1.84, 0, satin("#c8102e", { value: club, ink: "#ffffff", font: display })],
    [1.47, 2.1, satin("#f6f4ef", { value: club, ink: "#c8102e", font: display })],
    [1.13, 4, satin("#141214", { value: club, ink: "#ffffff", font: display })],
  ];
  for (const [x, phase, m] of sets) {
    const one = ribbon({ x, top: 5.52, len: 5.05 - (1.84 - x) * 0.25, width: 0.38, gap: 0.2, lean: 0.012, phase, cut: "slant" });
    add(join([one, mirror(one)]), m);
  }
  return g;
}
