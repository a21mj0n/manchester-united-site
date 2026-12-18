/**
 * Stadion modeli uchun yordamchilar: geometriya yig'uvchilar va
 * canvas'da chiziladigan teksturalar. Tashqi rasm fayli ishlatilmaydi.
 */
import * as THREE from "three";

export type P3 = [number, number, number];

/** Bir materialdagi ko'p yuzani bitta mesh'ga yig'adi (kam draw call). UV — metrda. */
export class Batch {
  private pos: number[] = [];
  private nor: number[] = [];
  private uv: number[] = [];

  constructor(
    public material: THREE.Material,
    public cast = true,
    public receive = true,
  ) {}

  tri(a: P3, b: P3, c: P3, uvs?: [number, number][]) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    this.pos.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) this.nor.push(nx, ny, nz);
    const t = uvs ?? ([a, b, c].map((p) => [p[0], p[2]]) as [number, number][]);
    for (const q of t) this.uv.push(q[0], q[1]);
  }

  /** a→b pastki qirra, c→d yuqori qirra (b ustida c) */
  quad(a: P3, b: P3, c: P3, d: P3, u0 = 0) {
    const w = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const h = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]);
    this.tri(a, b, c, [[u0, 0], [u0 + w, 0], [u0 + w, h]]);
    this.tri(a, c, d, [[u0, 0], [u0 + w, h], [u0, h]]);
  }

  box(cx: number, y0: number, cz: number, w: number, h: number, d: number, rot = 0) {
    const c = Math.cos(rot), s = Math.sin(rot);
    const p = (x: number, y: number, z: number): P3 => [
      cx + x * c + z * s, y0 + y, cz - x * s + z * c,
    ];
    const x = w / 2, z = d / 2;
    this.quad(p(-x, 0, z), p(x, 0, z), p(x, h, z), p(-x, h, z));
    this.quad(p(x, 0, -z), p(-x, 0, -z), p(-x, h, -z), p(x, h, -z));
    this.quad(p(x, 0, z), p(x, 0, -z), p(x, h, -z), p(x, h, z));
    this.quad(p(-x, 0, -z), p(-x, 0, z), p(-x, h, z), p(-x, h, -z));
    this.quad(p(-x, h, z), p(x, h, z), p(x, h, -z), p(-x, h, -z));
    this.quad(p(-x, 0, -z), p(x, 0, -z), p(x, 0, z), p(-x, 0, z));
  }

  /** Polyline bo'ylab tik devor */
  wall(pts: [number, number][], y0: number, y1: number | ((i: number) => number)) {
    let u = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
      const ya = typeof y1 === "number" ? y1 : y1(i);
      const yb = typeof y1 === "number" ? y1 : y1(i + 1);
      this.quad([ax, y0, az], [bx, y0, bz], [bx, yb, bz], [ax, ya, az], u);
      u += Math.hypot(bx - ax, bz - az);
    }
  }

  /** Gorizontal to'rtburchak (yer qatlamlari) */
  flat(x0: number, z0: number, x1: number, z1: number, y: number) {
    this.tri([x0, y, z1], [x1, y, z1], [x1, y, z0]);
    this.tri([x0, y, z1], [x1, y, z0], [x0, y, z0]);
  }

  addTo(scene: THREE.Object3D) {
    if (!this.pos.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
    const m = new THREE.Mesh(g, this.material);
    m.castShadow = this.cast;
    m.receiveShadow = this.receive;
    scene.add(m);
  }
}

/** Po'lat quvurlar: fermalar shu sinf orqali bitta InstancedMesh bo'ladi */
export class Bars {
  private list: { a: THREE.Vector3; b: THREE.Vector3; r: number }[] = [];

  constructor(private material: THREE.Material) {}

  add(a: P3, b: P3, r = 0.2) {
    this.list.push({ a: new THREE.Vector3(...a), b: new THREE.Vector3(...b), r });
  }

  /** To'rt burchakli kesimlar ketma-ketligidan fazoviy ferma */
  loft(sections: [P3, P3, P3, P3][], r = 0.32, web = 0.16) {
    sections.forEach((s, i) => {
      for (let k = 0; k < 4; k++) this.add(s[k], s[(k + 1) % 4], web);
      const n = sections[i + 1];
      if (!n) return;
      for (let k = 0; k < 4; k++) {
        this.add(s[k], n[k], r);
        const j = (k + 1) % 4;
        if ((i + k) % 2) this.add(s[k], n[j], web);
        else this.add(s[j], n[k], web);
      }
    });
  }

  addTo(scene: THREE.Object3D) {
    const geo = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);
    const mesh = new THREE.InstancedMesh(geo, this.material, this.list.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
    this.list.forEach(({ a, b, r }, i) => {
      dir.subVectors(b, a);
      const len = dir.length();
      q.setFromUnitVectors(up, dir.normalize());
      m.compose(a.clone().add(b).multiplyScalar(0.5), q, new THREE.Vector3(r, len, r));
      mesh.setMatrixAt(i, m);
    });
    mesh.castShadow = true;
    mesh.computeBoundingSphere();
    scene.add(mesh);
  }
}

/* ---------- Canvas teksturalar ---------- */

export function canvasTexture(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
  metres?: [number, number],
) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  draw(el.getContext("2d")!);
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (metres) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1 / metres[0], 1 / metres[1]);
  }
  return t;
}

/** Takrorlanadigan oddiy naqshlar. O'lcham — bitta takror necha metr. */
export const brickTexture = () =>
  canvasTexture(128, 128, (c) => {
    c.fillStyle = "#8f5540";
    c.fillRect(0, 0, 128, 128);
    for (let r = 0; r < 8; r++)
      for (let k = -1; k < 4; k++) {
        const v = (r * 7 + k * 13) % 5;
        c.fillStyle = ["#a4553b", "#b0603f", "#9c4e36", "#a95a42", "#b5674a"][(v + 5) % 5];
        c.fillRect(k * 32 + (r % 2) * 16 + 1, r * 16 + 1, 30, 14);
      }
  }, [2, 1.4]);

export const claddingTexture = (base: string, line: string) =>
  canvasTexture(64, 64, (c) => {
    c.fillStyle = base;
    c.fillRect(0, 0, 64, 64);
    c.fillStyle = line;
    for (let i = 0; i < 4; i++) c.fillRect(i * 16, 0, 3, 64);
    c.fillRect(0, 0, 64, 2);
  }, [3, 5]);

export const glassTexture = () =>
  canvasTexture(128, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 128, 128);
    g.addColorStop(0, "#3f8f80");
    g.addColorStop(0.5, "#1f5f58");
    g.addColorStop(1, "#357c70");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#12332f";
    c.fillRect(0, 0, 4, 128);
    c.fillRect(64, 0, 3, 128);
    c.fillRect(0, 0, 128, 4);
    c.fillRect(0, 64, 128, 3);
  }, [4, 5]);

export const roofTexture = (base: string, line: string) =>
  canvasTexture(128, 128, (c) => {
    c.fillStyle = base;
    c.fillRect(0, 0, 128, 128);
    c.strokeStyle = line;
    c.globalAlpha = 0.35;
    for (let i = 0; i < 128; i += 8) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i, 128);
      c.stroke();
    }
    c.globalAlpha = 1;
    c.lineWidth = 4;
    c.strokeRect(0, 0, 128, 128);
  }, [7, 7]);

/** Matnli lavha. `n` — lavha qaragan yo'nalish (x, z). */
export function label(
  text: string,
  at: P3,
  n: [number, number],
  h: number,
  o: { color?: string; bg?: string; glow?: THREE.Material[]; stretch?: number } = {},
) {
  const font = "900 100px Arial, Helvetica, sans-serif";
  const probe = document.createElement("canvas").getContext("2d")!;
  probe.font = font;
  const w = Math.ceil(probe.measureText(text).width) + 40;
  const map = canvasTexture(w, 128, (c) => {
    if (o.bg) {
      c.fillStyle = o.bg;
      c.fillRect(0, 0, w, 128);
    }
    c.font = font;
    c.textBaseline = "middle";
    c.fillStyle = o.color ?? "#d81f26";
    c.fillText(text, 20, 68);
  });
  const mat = new THREE.MeshLambertMaterial({
    map,
    alphaTest: o.bg ? 0 : 0.4,
    emissiveMap: map,
    emissive: 0xffffff,
    emissiveIntensity: 0.15,
  });
  o.glow?.push(mat);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(((h * w) / 128) * (o.stretch ?? 1), h),
    mat,
  );
  mesh.position.set(...at);
  mesh.rotation.y = Math.atan2(n[0], n[1]);
  return mesh;
}

/* ---------- O'rindiqlardagi yozuv uchun 5x7 shrift ---------- */

const GLYPHS: Record<string, string> = {
  A: "01110100011000111111100011000110001",
  C: "01111100001000010000100001000001111",
  D: "11110100011000110001100011000111110",
  E: "11111100001000011110100001000011111",
  F: "11111100001000011110100001000010000",
  H: "10001100011000111111100011000110001",
  I: "11111001000010000100001000010011111",
  M: "10001110111010110101100011000110001",
  N: "10001110011010110011100011000110001",
  O: "01110100011000110001100011000101110",
  R: "11110100011000111110101001001010001",
  S: "01111100001000001110000010000111110",
  T: "11111001000010000100001000010000100",
  U: "10001100011000110001100011000101110",
};

/** u — matn bo'ylab metr (markazdan), v — 0 (past) … 1 (tepa) */
export function textHit(text: string, width: number, u: number, v: number) {
  if (v < 0 || v >= 1) return false;
  const slot = width / text.length;
  const p = (u + width / 2) / slot;
  const i = Math.floor(p);
  if (i < 0 || i >= text.length) return false;
  const col = Math.floor(((p - i - 0.14) / 0.72) * 5);
  if (col < 0 || col > 4) return false;
  const row = 6 - Math.floor(v * 7);
  return GLYPHS[text[i]]?.[row * 5 + col] === "1";
}
