import * as THREE from "three";

import { band, engraved, flute, handle, join, metal, mirror, smooth, TAU, turn, years, type Geo, type P2, type P3 } from "./forge";

/** Angliya kubogi (FA Cup) */
export function faCup(font: string): THREE.Group {
  const g = new THREE.Group();
  const ag = metal("#f3f2ef", 0.09);
  const add = (geo: Geo, m: THREE.Material = ag) => g.add(new THREE.Mesh(geo, m));

  // Qora poydevor va o'yma halqa
  add(turn([[[0, 0], [1.5, 0]], [[1.5, 0], [1.54, 0.1], [1.46, 0.2]], [[1.46, 0.2], [1.4, 1.2]], [[1.4, 1.2], [1.36, 1.28], [1.2, 1.3]], [[1.2, 1.3], [0, 1.3]]]),
    new THREE.MeshPhysicalMaterial({ color: "#0c0b0c", roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 }));
  const list = years("angliya-kubogi");
  add(band(1.47, 0.34, 1.06), engraved(["MANCHESTER UNITED", list.join("   ")], 1.47, 0.72, font));
  add(turn([[[1.44, 0.3], [1.52, 0.32], [1.47, 0.35]], [[1.47, 1.05], [1.5, 1.08], [1.41, 1.1]]]));

  add(flute([[1.12, 1.3], [1.1, 1.42], [0.86, 1.62], [0.5, 1.8], [0.36, 2.02]], 24, (y) => (y > 1.42 ? 0.06 : 0)));
  add(turn([[[0.36, 2.02], [0.56, 2.12], [0.36, 2.22]], [[0.36, 2.22], [0.32, 2.32]]]));

  const bowl: P2[] = [[0.32, 2.32], [0.8, 2.46], [1.26, 2.78], [1.56, 3.25], [1.66, 3.75], [1.56, 4.2], [1.28, 4.55], [1.12, 4.8], [1.18, 5.05], [1.4, 5.25]];
  add(flute(bowl, 32, (y) => 0.055 * THREE.MathUtils.clamp((3.05 - y) * 5, 0, 1)));
  add(turn([
    [[1.4, 5.25], [1.47, 5.31], [1.38, 5.37]],
    // Qopqoq va uchidagi g'uncha
    [[1.38, 5.37], [1.3, 5.5], [1.02, 5.72], [0.6, 5.86], [0.3, 6]],
    [[0.3, 6], [0.4, 6.07], [0.26, 6.14]],
  ]));
  add(flute([[0.2, 6.14], [0.36, 6.36], [0.34, 6.62], [0.16, 6.88], [0.02, 7]], 10, () => 0.16));

  // Uzum boshlari va tok novdasi: kosa sirtiga yopishgan bo'rtma naqsh
  const prof = smooth(bowl, 14);
  const rAt = (y: number) => {
    const i = Math.max(1, prof.findIndex((p) => p.y >= y));
    const a = prof[i - 1], b = prof[i];
    return a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y);
  };
  const on = (a: number, y: number, lift = 0.02): P3 => {
    const r = rAt(y) + lift;
    return [Math.sin(a) * r, y, Math.cos(a) * r];
  };
  const relief: Geo[] = [];
  const N = 8;
  const vineY = (a: number) => 4 + 0.16 * Math.sin(a * N);
  const vine: P3[] = [];
  for (let i = 0; i < 160; i++) vine.push(on((i / 160) * TAU, vineY((i / 160) * TAU), 0.012));
  relief.push(new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(vine.map((p) => new THREE.Vector3(...p)), true), 400, 0.03, 6, true,
  ));
  const leaf = new THREE.Shape();
  for (let i = 0; i <= 60; i++) {
    const t = (i / 60) * TAU, r = 0.19 * (0.86 + 0.17 * Math.cos(5 * t) + 0.05 * Math.cos(15 * t)) * (1 - 0.1 * Math.cos(t));
    leaf[i ? "lineTo" : "moveTo"](Math.sin(t) * r, Math.cos(t) * r);
  }
  for (let k = 0; k < N; k++) {
    const a = ((k + 0.25) / N) * TAU, b = ((k + 0.75) / N) * TAU;
    // Bosh: pastga qarab torayadigan sharchalar
    [4, 5, 4, 3, 2, 1].forEach((n, row) => {
      for (let i = 0; i < n; i++) {
        const y = 3.86 - row * 0.095, [x, yy, z] = on(a + (i - (n - 1) / 2) * 0.066, y, 0.025);
        relief.push(new THREE.SphereGeometry(0.056, 9, 7).translate(x, yy, z));
      }
    });
    for (const [ang, y, s] of [[a, 4.17, 0.9], [b, 3.72, 1.15], [b + 0.16, 4.05, 0.75]]) {
      const l = new THREE.ExtrudeGeometry(leaf, { depth: 0.02, bevelSize: 0.02, bevelThickness: 0.025, bevelSegments: 2, curveSegments: 4 });
      const [x, yy, z] = on(ang, y, 0);
      const slope = (rAt(y + 0.05) - rAt(y - 0.05)) / 0.1;
      relief.push(l.scale(s, s, 1).rotateZ(ang * 3).rotateX(Math.atan(slope)).rotateY(ang).translate(x, yy, z));
    }
  }
  add(join(relief));

  // Jimjimador dastalar
  const arm = handle(
    [[1.3, 2.86], [1.72, 2.74], [2.2, 3], [2.46, 3.6], [2.44, 4.3], [2.12, 4.82], [1.68, 4.92], [1.42, 4.68], [1.58, 4.46], [1.76, 4.6]],
    (t) => 0.17 * (1 - 0.45 * t), (t) => 0.1 * (1 - 0.35 * t), 120,
  );
  const curl = handle([[2.44, 3.5], [2.7, 3.3], [2.72, 3.02], [2.5, 2.96], [2.46, 3.12]], (t) => 0.1 * (1 - 0.4 * t), (t) => 0.06 * (1 - 0.3 * t), 40);
  const stem = handle([[2.3, 4.6], [1.8, 5], [1.36, 5.16]], () => 0.09, () => 0.06, 24);
  add(join([arm, curl, stem, mirror(arm), mirror(curl), mirror(stem)]));
  return g;
}

