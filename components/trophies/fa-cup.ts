import * as THREE from "three";

import {
  blob, blockSatin, engraved, flute, handle, inscription, join, metal, mirror, ribbon, satin, silver, surface,
  TAU, tube, turn, years, type Fonts, type Geo, type P2,
} from "./forge";

const BODY: P2[] = [
  [1.2, 3.24], [1.12, 3.4], [0.98, 3.58], [0.88, 3.78], [0.85, 4.05], [0.86, 4.4], [0.91, 4.75], [0.97, 5], [1.01, 5.2], [1.04, 5.38],
];
const LID: P2[] = [[1.06, 5.5], [0.95, 5.62], [0.88, 5.74], [0.85, 5.88]];

/** Tasma bo'ylab tok novdasi: to'lqin, barglar va uzum boshlari */
function vine(s: ReturnType<typeof surface>, y: number, wave: number, n: number, k: number): Geo[] {
  const parts: Geo[] = [];
  const pts: P2[] = [];
  for (let i = 0; i <= n * 8; i++) {
    const a = (i / (n * 8)) * TAU;
    pts.push([a, y + wave * Math.sin(a * n)]);
  }
  parts.push(s.line(pts, 0.013 * k, 0.012, n * 14));
  for (let i = 0; i < n; i++) {
    // Cho'qqi ostida uzum, chuqurlik ustida besh bo'lakli barg
    const a = ((i + 0.25) / n) * TAU, b = ((i + 0.75) / n) * TAU, r = s.r(y);
    [3, 2, 1].forEach((m, row) => {
      for (let j = 0; j < m; j++)
        parts.push(s.bead(a + ((j - (m - 1) / 2) * 0.05 * k) / r, y + wave * 0.35 - row * 0.043 * k, 0.029 * k, 0.029 * k, 0, 0.018, 0.9));
    });
    for (let j = -2; j <= 2; j++) {
      const t = j * 0.62;
      parts.push(s.bead(b + (Math.sin(t) * 0.05 * k) / r, y - wave * 0.2 + Math.cos(t) * 0.05 * k, 0.022 * k, 0.055 * k, -t, 0.014));
    }
  }
  return parts;
}

/** Angliya kubogi (FA Cup): qopqoqli, ikki dastali, qora halqali baland poydevorda */
export function faCup({ text, display }: Fonts): THREE.Group {
  const g = new THREE.Group();
  const ag = silver();
  const add = (geo: Geo, m: THREE.Material = ag) => g.add(new THREE.Mesh(geo, m));

  // Qora poydevor va o'rtadagi qora halqa
  add(turn([
    [[0, 0], [1.48, 0]], [[1.48, 0], [1.57, 0.08], [1.57, 0.4], [1.5, 0.56]], [[1.5, 0.56], [1.4, 0.58]],
    [[1.08, 1.45], [1.16, 1.48], [1.18, 1.62], [1.16, 1.77], [1.08, 1.8]],
  ]), new THREE.MeshPhysicalMaterial({ color: "#0a090a", roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.06 }));
  add(turn([
    [[1.47, 0.57], [1.49, 0.62], [1.45, 0.68]], [[1.45, 0.68], [1.46, 0.76], [1.4, 0.84]],
    [[1.4, 0.84], [1.35, 0.86], [1.33, 0.92]], [[1.33, 0.92], [1.2, 0.97], [1.13, 1.04]],
    [[1.08, 1.4], [1.12, 1.43], [1.07, 1.46]],
    // Halqa ustidagi zinapoyalar va bo'yin
    [[1.08, 1.8], [1.07, 1.86], [1.02, 1.89]], [[1.02, 1.89], [1, 1.95], [0.92, 1.98]],
    [[0.92, 1.98], [0.9, 2.05], [0.85, 2.08]], [[0.82, 2.14], [0.7, 2.2], [0.55, 2.25]],
    [[0.55, 2.25], [0.5, 2.3], [0.52, 2.36]], [[0.52, 2.36], [0.56, 2.38], [0.55, 2.42]],
  ], 128));
  add(turn([[[1.12, 1.03], [1.08, 1.41]]]), engraved(
    ["MANCHESTER UNITED", years("angliya-kubogi")], 1.09, 0.38, text,
  ));
  // Arqonsimon halqa
  add(flute([[0.85, 2.07], [0.89, 2.1], [0.84, 2.15]], 72, () => 0.03));

  // Bo'laklarga ajralgan kosa, ustida silliq tana
  add(flute(
    [[0.55, 2.42], [0.82, 2.47], [1.05, 2.58], [1.19, 2.76], [1.24, 2.96], [1.23, 3.12], [1.2, 3.24]],
    18, (y) => 0.085 * THREE.MathUtils.smoothstep(3.2 - y, 0, 0.3),
  ));
  add(turn([
    BODY,
    [[1.04, 5.38], [1.09, 5.41], [1.1, 5.46], [1.06, 5.5]],
    LID,
    [[0.85, 5.88], [0.83, 5.93], [0.76, 5.94]], [[0.76, 5.94], [0.5, 5.95], [0.36, 5.98], [0.29, 6.05]],
    [[0.29, 6.05], [0.31, 6.12], [0.42, 6.18]],
    [[0.42, 6.37], [0.3, 6.44], [0.19, 6.52]], [[0.19, 6.52], [0.2, 6.55], [0.13, 6.58]],
    [[0.13, 6.58], [0.09, 6.65], [0.08, 6.78]],
    // Uchidagi ko'zacha
    [[0.08, 6.78], [0.18, 6.81], [0.23, 6.88], [0.235, 6.95], [0.19, 7.06], [0.13, 7.17], [0.115, 7.26]],
    [[0.115, 7.26], [0.15, 7.29], [0.15, 7.35], [0.11, 7.38]], [[0.11, 7.38], [0.07, 7.4], [0.075, 7.46], [0.04, 7.52], [0, 7.53]],
  ], 128));
  add(flute([[0.42, 6.18], [0.49, 6.23], [0.49, 6.32], [0.42, 6.37]], 44, () => 0.05));

  // Uzum va tok barglari: og'iz tasmasi, kosa yelkasi va qopqoq cheti
  const body = surface(BODY), lid = surface(LID);
  const chased = metal("#dedbd8", 0.2);
  add(join([
    ...vine(body, 5.13, 0.055, 14, 1.25),
    ...vine(body, 3.35, 0.04, 14, 1.1),
    ...vine(lid, 5.8, 0.025, 14, 0.85),
    body.line(Array.from({ length: 65 }, (_, i): P2 => [(i / 64) * TAU, 5.29]), 0.017, 0.006, 160),
    body.line(Array.from({ length: 65 }, (_, i): P2 => [(i / 64) * TAU, 4.95]), 0.017, 0.006, 160),
    body.line(Array.from({ length: 65 }, (_, i): P2 => [(i / 64) * TAU, 3.5]), 0.014, 0.006, 160),
  ]), chased);

  g.add(inscription([[0.85, 4.05], [0.86, 4.4], [0.91, 4.75]], 1.75, [1536, 720], (write) => {
    write("THE FOOTBALL", 210, `600 104px ${text}`);
    write("ASSOCIATION", 345, `600 104px ${text}`);
    write("CHALLENGE CUP", 480, `600 104px ${text}`);
  }));

  // Ikki bukilgan dasta: tepada katta, pastda kichik yoy
  const arm = join([
    handle(
      [[1.02, 5.36], [1.3, 5.5], [1.6, 5.55], [1.84, 5.42], [1.96, 5.12], [1.92, 4.76], [1.72, 4.46], [1.42, 4.26], [1.18, 4.12], [1.04, 3.92], [1, 3.72], [1.06, 3.56], [1.17, 3.55], [1.18, 3.64]],
      (t) => 0.13 - 0.06 * t, (t) => 0.075 - 0.03 * t, 150, 0.8,
    ),
    // Ustidagi tikan, ichki jimjima va ulanish joylari
    tube([[1.72, 5.5, 0], [1.6, 5.6, 0], [1.5, 5.69, 0]], 0.04, 10),
    blob(1.5, 5.7, 0, 0.03, 0.045, 0.03),
    handle([[1.1, 5.44], [1.3, 5.36], [1.36, 5.2], [1.27, 5.09], [1.18, 5.15], [1.22, 5.23]], () => 0.075, () => 0.035, 50),
    blob(1.05, 5.3, 0, 0.08, 0.13, 0.13),
    blob(1.02, 3.62, 0, 0.09, 0.09, 0.09),
  ]);
  add(join([arm, mirror(arm)]), chased);

  // Suratdagidek oq hoshiyali qizil-ko'k lentalar
  const red = "#d0152c", navy = "#1d2f6f";
  const cloth = blockSatin([{ value: "FA CUP", color: red }, { value: "MAN UNITED", color: navy }, { value: "FA CUP", color: red }], display);
  const tail = ribbon({ x: 1.6, top: 5.62, len: 4.75, width: 0.52, gap: 0.2, phase: 0.8, lean: 0.03 });
  add(join([tail, mirror(tail)]), cloth);
  const knot = join([
    new THREE.TorusGeometry(0.14, 0.06, 12, 28).scale(1.1, 1.1, 1.9).rotateY(Math.PI / 2).translate(1.58, 5.51, 0),
    blob(1.59, 5.4, 0.2, 0.17, 0.09, 0.06), blob(1.59, 5.4, -0.2, 0.17, 0.09, 0.06),
  ]);
  add(join([knot, mirror(knot)]), satin(navy));
  return g;
}
