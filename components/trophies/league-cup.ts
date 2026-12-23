import * as THREE from "three";

import {
  band, blob, engraved, handle, inscription, join, metal, ribbon, satin, silver, surface, TAU, tube, turn, years,
  type Fonts, type Geo, type P2,
} from "./forge";

const BOWL: P2[] = [
  [0.6, 2.9], [0.92, 3.02], [1.2, 3.28], [1.37, 3.68], [1.42, 4.2], [1.41, 4.8], [1.42, 5.4], [1.48, 5.75], [1.6, 6], [1.67, 6.12],
];

/** Kosadagi gulli bo'rtma: uchli tepa, jimjima yelka, chig'anoq va pastga tushgan poya */
function cartouche(s: ReturnType<typeof surface>, a: number, y: number, k: number): Geo[] {
  const at = (u: number) => a + (u * k) / 1.4;
  const curl = (u: number, v: number, r: number, dir: number): Geo => {
    const pts: P2[] = [];
    for (let i = 0; i <= 18; i++) {
      const t = (i / 18) * 1.6 * TAU, q = r * k * (1 - i / 24);
      pts.push([at(u) + (dir * Math.cos(t) * q) / 1.4, y + v * k + Math.sin(t) * q]);
    }
    return s.line(pts, 0.024 * k + 0.004, 0.085);
  };
  const parts: Geo[] = [
    // Asosi: naqsh konturi bo'yicha to'lqinli yostiqcha
    s.pad(a, y, 0.075, (t) => {
      const v = Math.cos(t), u = Math.sin(t);
      const w = 0.36 * (1 + 0.16 * Math.cos(6 * t)) * (v > 0 ? 1 - 0.35 * v ** 2 : 1 - 0.55 * v ** 2);
      return [u * w * k, (v > 0 ? 0.66 : 0.78) * v * k];
    }),
    // Uchidagi kurtak va yuraksimon juft barg
    s.bead(a, y + 0.56 * k, 0.045 * k, 0.1 * k, 0, 0.08),
    s.bead(at(-0.07), y + 0.4 * k, 0.05 * k, 0.1 * k, 0.6, 0.085),
    s.bead(at(0.07), y + 0.4 * k, 0.05 * k, 0.1 * k, -0.6, 0.085),
    s.bead(a, y + 0.26 * k, 0.055 * k, 0.055 * k, 0, 0.09),
    curl(-0.2, 0.17, 0.095, 1), curl(0.2, 0.17, 0.095, -1),
    curl(-0.14, -0.36, 0.06, 1), curl(0.14, -0.36, 0.06, -1),
    s.bead(at(-0.27), y - 0.06 * k, 0.055 * k, 0.055 * k, 0, 0.06),
    s.bead(at(0.27), y - 0.06 * k, 0.055 * k, 0.055 * k, 0, 0.06),
    s.bead(a, y - 0.42 * k, 0.05 * k, 0.09 * k, 0, 0.08),
    s.bead(a, y - 0.6 * k, 0.04 * k, 0.07 * k, 0, 0.07),
  ];
  // Chig'anoq: markazdan yoyilgan tillar
  for (let i = -3; i <= 3; i++) {
    const t = i * 0.4;
    parts.push(s.bead(at(Math.sin(t) * 0.13), y - 0.14 * k + Math.cos(t) * 0.13 * k, 0.026 * k, 0.1 * k, -t, 0.085));
  }
  // Oyoqqa tushadigan ikki poya
  for (const d of [-1, 1])
    parts.push(s.line([[at(d * 0.09), y - 0.5 * k], [at(d * 0.075), y - 0.85 * k], [a + d * 0.06, 3.12], [a + d * 0.08, 2.96]], 0.03, 0.012));
  return parts;
}

/** Shoxga o'xshash dasta, +x tomonda */
function horn(): Geo {
  const line: P2[] = [
    [1.42, 5.55], [1.72, 5.62], [2.05, 5.84], [2.4, 5.84], [2.66, 5.6], [2.72, 5.22], [2.56, 4.86], [2.24, 4.62], [1.86, 4.46], [1.4, 4.36],
  ];
  const parts: Geo[] = [
    handle(line, (t) => 0.15 - 0.05 * t, (t) => 0.13 - 0.045 * t, 110, 0.85),
    // Tashqariga qayrilgan uchi
    tube([[2.36, 5.86, 0], [2.62, 5.88, 0], [2.8, 5.94, 0], [2.86, 6.06, 0]], 0.045, 16),
    blob(2.86, 6.08, 0, 0.04, 0.06, 0.04),
    // Pastki tugmacha
    blob(1.5, 4.38, 0, 0.09, 0.17, 0.17), blob(1.62, 4.41, 0, 0.09, 0.12, 0.12),
  ];
  // Bo'yniga yoyilgan panja
  for (let i = -3; i <= 3; i++) {
    const z = i * 0.075;
    parts.push(tube([[1.74, 5.64, z * 0.5], [1.56, 5.6 - Math.abs(i) * 0.015, z * 1.2], [1.44, 5.32 + Math.abs(i) * 0.05, z * 1.7], [1.41, 4.98 + Math.abs(i) * 0.1, z * 1.2]], 0.042, 14));
  }
  // Yon tomonidagi munchoqlar
  const c = new THREE.CatmullRomCurve3(line.map(([x, y]) => new THREE.Vector3(x, y, 0)));
  for (let i = 0; i < 22; i++) {
    const t = 0.22 + (i / 21) * 0.5, p = c.getPointAt(t);
    for (const s of [-1, 1]) parts.push(new THREE.SphereGeometry(0.026, 8, 6).translate(p.x, p.y, s * (0.15 - 0.05 * t)));
  }
  return join(parts);
}

/** Liga kubogi (EFL Cup): uch dastali kosa */
export function leagueCup({ text, display }: Fonts): THREE.Group {
  const g = new THREE.Group();
  const ag = silver();
  ag.color.set("#f7f3f1");
  const add = (geo: Geo, m: THREE.Material = ag) => g.add(new THREE.Mesh(geo, m));

  add(turn([
    [[0, 0], [1.5, 0]], [[1.5, 0], [1.56, 0.08], [1.52, 0.2]], [[1.52, 0.2], [1.47, 0.24], [1.45, 0.32]],
    [[1.45, 0.32], [1.42, 0.42], [1.36, 0.46]], [[1.36, 0.46], [1.34, 0.62]],
    [[1.34, 1.6], [1.37, 1.64], [1.35, 1.72]], [[1.35, 1.72], [1.2, 1.75]],
  ]), new THREE.MeshPhysicalMaterial({ color: "#0b090a", roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.06 }));
  add(band(1.33, 0.62, 1.6), engraved(
    ["EFL CUP", "MANCHESTER UNITED", years("liga-kubogi").join("    ")], 1.33, 0.98, text,
  ));
  add(turn([
    [[1.27, 1.74], [1.29, 1.8], [1.25, 1.87]], [[1.25, 1.87], [1.18, 1.92], [1.16, 2]], [[1.16, 2], [1.04, 2.05]],
    [[1.04, 2.05], [1.05, 2.15], [1.02, 2.27]], [[1.02, 2.27], [0.98, 2.37], [0.78, 2.5], [0.62, 2.62], [0.58, 2.72]],
    [[0.58, 2.72], [0.66, 2.79], [0.6, 2.86]], [[0.6, 2.86], [0.6, 2.9]],
    BOWL,
    [[1.67, 6.12], [1.7, 6.16], [1.66, 6.2]],
    [[1.66, 6.2], [1.52, 6], [1.38, 5.6], [1.36, 4.6], [1.3, 3.7], [0.9, 3.15], [0, 3]],
  ], 144));

  const s = surface(BOWL);
  const relief: Geo[] = [];
  for (let i = 0; i < 6; i++) {
    relief.push(...cartouche(s, ((i + 0.5) / 6) * TAU, 4.22, 1));
    relief.push(...cartouche(s, (i / 6) * TAU, 3.72, 0.56));
  }
  // Naqsh va dastalar kosadan xiraroq kumush: relyefi ajralib turadi
  const chased = metal("#e6dbd6", 0.24);
  add(join(relief), chased);

  g.add(inscription([[1.42, 4.2], [1.41, 4.8], [1.42, 5.4], [1.48, 5.75]], 1.06, [1024, 1060], (write) => {
    write("THE FOOTBALL LEAGUE CUP", 235, `500 82px ${text}`);
    write("Presented by The President", 345, `italic 500 70px Georgia, serif`);
    write("J. RICHARDS Esq. J.P.", 455, `500 80px ${text}`);
    write("Season 1960-61", 565, `italic 500 74px Georgia, serif`);
  }));

  // Uch dasta, orasi 120°
  const arm = horn();
  const club = "MANCHESTER UNITED";
  const red = satin("#c8102e", { value: club, ink: "#ffffff", font: display });
  const white = satin("#f6f4ef", { value: club, ink: "#c8102e", font: display });
  const arms: Geo[] = [], reds: Geo[] = [], knots: Geo[] = [], whites: Geo[] = [];
  // Old-o'ng, old-chap va orqa
  [-Math.PI / 6, (-5 * Math.PI) / 6, Math.PI / 2].forEach((turnY, i) => {
    arms.push(arm.clone().rotateY(turnY));
    const tie = [
      new THREE.TorusGeometry(0.19, 0.1, 12, 30).scale(1.12, 1.12, 2.1).rotateY(Math.PI / 2).translate(2.1, 5.84, 0),
      blob(2.1, 5.7, 0.3, 0.2, 0.15, 0.1),
    ];
    reds.push(ribbon({ x: 2.1, top: 6.02, len: 4.75, width: 0.62, gap: 0.29, phase: i * 2 }).rotateY(turnY));
    knots.push(...tie.map((q) => q.rotateY(turnY)));
    whites.push(ribbon({ x: 2.27, top: 5.88, len: 5.05, width: 0.56, gap: 0.17, phase: i * 2 }).rotateY(turnY));
  });
  add(join(arms), chased);
  add(join(reds), red);
  add(join(knots), satin("#c8102e"));
  add(join(whites), white);
  return g;
}
