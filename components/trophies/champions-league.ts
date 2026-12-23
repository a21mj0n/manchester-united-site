import * as THREE from "three";

import { handle, inscription, join, mirror, silver, turn, type Fonts, type Geo, type P2 } from "./forge";

/** Chempionlar ligasi kubogi: yelkasi qirrali, dastalari og'izdan baland ko'tarilgan */
export function championsLeague({ text }: Fonts): THREE.Group {
  const g = new THREE.Group();
  const ag = silver();
  const add = (geo: Geo) => g.add(new THREE.Mesh(geo, ag));

  const body: P2[] = [[0.64, 1.42], [0.82, 1.68], [1.02, 2.05], [1.23, 2.55], [1.41, 3.1], [1.54, 3.65], [1.62, 4.25], [1.66, 4.8], [1.67, 5.06]];
  add(turn([
    [[0, 0], [1.24, 0]], [[1.24, 0], [1.31, 0.06], [1.33, 0.16], [1.29, 0.27]],
    [[1.29, 0.27], [1.22, 0.33], [1.2, 0.39]], [[1.2, 0.39], [1.17, 0.46], [1.02, 0.55], [0.78, 0.7], [0.58, 0.87], [0.47, 1.02]],
    [[0.47, 1.02], [0.45, 1.07], [0.5, 1.12]], [[0.53, 1.12], [0.55, 1.2]], [[0.55, 1.2], [0.6, 1.22], [0.58, 1.26]],
    [[0.62, 1.26], [0.65, 1.39]], [[0.65, 1.39], [0.66, 1.41], [0.64, 1.42]],
    body,
    // O'tkir yelka va bo'yin
    [[1.67, 5.06], [1.68, 5.09], [1.64, 5.11]], [[1.64, 5.11], [1.5, 5.19], [1.34, 5.34], [1.23, 5.52], [1.19, 5.68]],
    [[1.19, 5.68], [1.14, 5.71], [1.13, 5.8]], [[1.13, 5.8], [1.17, 5.87], [1.27, 5.92], [1.31, 5.97], [1.28, 6.03], [1.22, 6.05]],
    // Ichki yuzasi
    [[1.22, 6.05], [1.1, 5.95], [1.08, 5.75], [1.2, 5.4], [1.5, 5.1], [1.55, 4.6], [1.3, 3.2], [0.6, 1.8], [0, 1.6]],
  ], 144));

  // «Katta quloqlar»: bo'yindan S bo'lib ko'tarilib, tashqaridan pastga tushadi
  const ear = handle(
    [
      [1.18, 5.42], [1.36, 5.66], [1.51, 5.92], [1.52, 6.18], [1.38, 6.44], [1.14, 6.66], [0.96, 6.92], [0.97, 7.18],
      [1.16, 7.38], [1.48, 7.44], [1.84, 7.28], [2.12, 6.92], [2.26, 6.4], [2.27, 5.8], [2.17, 5.1], [2, 4.4],
      [1.76, 3.6], [1.5, 2.95], [1.24, 2.4], [1.03, 2],
    ],
    (t) => 0.21 - 0.05 * Math.sin(t * Math.PI), () => 0.058, 200, 0.5,
  );
  // Tanaga yopishgan uchi
  const tongue = handle([[1.2, 2.42], [1.06, 2.1], [0.92, 1.84]], (t) => 0.2 - 0.12 * t, () => 0.05, 24);
  add(join([ear, tongue, mirror(ear), mirror(tongue)]));

  g.add(inscription([[1.41, 3.1], [1.54, 3.65], [1.62, 4.25]], 2.3, [2048, 660], (write) => {
    write("COUPE DES CLUBS CHAMPIONS", 170, `600 132px ${text}`);
    write("EUROPÉENS", 370, `600 132px ${text}`);
  }));
  return g;
}
