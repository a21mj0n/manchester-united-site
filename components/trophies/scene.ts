/** Kuboklar xonasi: vitrinalar, yorug'lik, kamera va aylantirish. */
import * as THREE from "three";

import { canvasTexture } from "@/components/stadium/kit";
import { TROPHIES, type TrophyId } from "@/lib/trophies";
import { BUILDERS } from "./models";

export interface TrophyRoomApi {
  /** null — hamma vitrinalar */
  focus(id: TrophyId | null, instant?: boolean): void;
  /** Panel yopib turgan joy (px): kubok qolgan qismning o'rtasida turadi */
  setInset(right: number, bottom: number): void;
  spin(dir: number): void;
  dispose(): void;
}

const GAP = 8.8;
const PLINTH = 7;
/** Chetki vitrinalar markazi orasidagi masofa */
const ROW = GAP * (TROPHIES.length - 1);
const CASE = { w: 6.4, h: 9.4 };
const FOV = 32;
const { clamp, lerp } = THREE.MathUtils;

/** Metallda aks etadigan studiya: qorong'i xona va bir necha yorug' panel */
function studio(renderer: THREE.WebGLRenderer) {
  const s = new THREE.Scene();
  const box = (color: string, k: number, size: [number, number, number], pos: [number, number, number]) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(...size),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }),
    );
    m.position.set(...pos);
    s.add(m);
  };
  box("#a9a5a8", 1, [40, 24, 40], [0, 4, 0]);
  // Pol: oldi yorug', chetlari qorong'i — kosaning pastki yarmi shundan yorishadi
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      map: canvasTexture(256, 256, (c) => {
        const g = c.createLinearGradient(0, 0, 256, 0);
        for (const [t, v] of [[0, 40], [0.16, 90], [0.27, 235], [0.4, 255], [0.47, 190], [0.52, 120], [0.58, 225], [0.72, 255], [0.84, 80], [1, 35]])
          g.addColorStop(t, `rgb(${v},${v - 4},${v})`);
        c.fillStyle = g;
        c.fillRect(0, 0, 256, 256);
        const d = c.createLinearGradient(0, 0, 0, 256);
        d.addColorStop(0.45, "rgba(20,14,18,.75)");
        d.addColorStop(0.62, "rgba(20,14,18,0)");
        c.fillStyle = d;
        c.fillRect(0, 0, 256, 256);
      }),
    }),
  );
  ground.position.y = -7.6;
  s.add(ground);
  // Shift: qatorlab chiroqlar
  for (let i = -3; i <= 3; i++) box("#fff6ea", 6, [1.6, 0.2, 30], [i * 5, 15.4, 0]);
  // Old devor: oq panellar orasida qora tirqishlar — xromga keskin aks beradi
  box("#f4f2f2", 1.25, [38, 15, 0.2], [0, 5, 19.6]);
  for (const [x, w] of [[-13, 2.4], [-7.2, 2.6], [-2.2, 0.7], [3.4, 1.1], [8.8, 2.8], [14, 1.6]])
    box("#17141a", 1, [w, 17, 0.2], [x, 4.6, 19.3]);
  box("#ffffff", 5, [0.2, 15, 5], [-17, 4, 8]);
  box("#ffffff", 4, [0.2, 13, 4], [17, 4, 6]);
  box("#17141a", 1, [0.2, 18, 2], [-17.5, 4, 1]);
  box("#17141a", 1, [0.2, 18, 2], [17.5, 4, 0]);
  box("#8e1420", 1, [22, 8, 0.2], [0, 3, -19]);
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(s, 0, 0.1, 100, { size: 512 });
  pm.dispose();
  disposeTree(s);
  return rt;
}

function disposeTree(root: THREE.Object3D) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    const mats = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
    for (const x of mats) {
      (x as THREE.MeshStandardMaterial).map?.dispose();
      x.dispose();
    }
  });
}

export function createTrophyRoom(
  host: HTMLElement,
  opts: {
    low: boolean;
    reducedMotion: boolean;
    fonts: { display: string; text: string };
    onPick(id: TrophyId): void;
  },
): TrophyRoomApi {
  const { low, reducedMotion, fonts } = opts;
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "Kuboklarning 3D modeli. Chap va o'ng tugmalar bilan aylantiring.");
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0b0708");
  scene.fog = new THREE.Fog("#0b0708", 55, 120);
  const env = studio(renderer);
  // Aks kuchi material bo'yicha har xil: scene.environment buni hisobga olmaydi
  const lit = <M extends THREE.MeshStandardMaterial>(m: M, k: number): M => {
    m.envMap = env.texture;
    m.envMapIntensity = k;
    return m;
  };
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 200);

  /* ---------- Xona ---------- */
  scene.add(new THREE.HemisphereLight("#ffe9d8", "#1a0c0d", 0.35));

  const slats = canvasTexture(256, 8, (c) => {
    c.fillStyle = "#6d1216";
    c.fillRect(0, 0, 256, 8);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = "#3a090c";
      c.fillRect(i * 64, 0, 7, 8);
      c.fillStyle = "#83181c";
      c.fillRect(i * 64 + 7, 0, 3, 8);
    }
  });
  slats.wrapS = slats.wrapT = THREE.RepeatWrapping;
  slats.repeat.set(30, 1);
  slats.anisotropy = 8;
  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 46),
    lit(new THREE.MeshStandardMaterial({ map: slats, roughness: 0.75 }), 0.22),
  );
  wall.position.set(0, 23, -9);
  scene.add(wall);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 120).rotateX(-Math.PI / 2),
    lit(new THREE.MeshStandardMaterial({ color: "#161113", roughness: 0.42, metalness: 0.1 }), 0.4),
  );
  scene.add(floor);

  const base = lit(new THREE.MeshStandardMaterial({ color: "#131013", roughness: 0.45 }), 0.7);
  const brass = lit(new THREE.MeshStandardMaterial({ color: "#dcb068", metalness: 1, roughness: 0.3 }), 1);
  const velvet = lit(new THREE.MeshStandardMaterial({ color: "#5c0d12", roughness: 0.95 }), 0.25);
  const lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff0da").multiplyScalar(1.6) });
  const glass = lit(new THREE.MeshPhysicalMaterial({
    color: "#ffffff", transparent: true, opacity: 0.018, roughness: 0.03, metalness: 0,
    depthWrite: false, side: THREE.DoubleSide,
  }), 0.9);
  const shade = new THREE.MeshBasicMaterial({
    transparent: true, depthWrite: false,
    map: canvasTexture(256, 256, (c) => {
      const g = c.createRadialGradient(128, 128, 20, 128, 128, 128);
      g.addColorStop(0, "rgba(0,0,0,.85)");
      g.addColorStop(0.45, "rgba(0,0,0,.6)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
    }),
  });

  const { w, h } = CASE;
  const slots = TROPHIES.map((t, i) => {
    const x = i * GAP - ROW / 2;
    const root = new THREE.Group();
    root.position.x = x;
    scene.add(root);
    const box = (m: THREE.Material, sx: number, sy: number, sz: number, px: number, py: number, pz: number) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m);
      b.position.set(px, py, pz);
      root.add(b);
    };
    box(base, w, PLINTH - 0.2, w, 0, (PLINTH - 0.2) / 2, 0);
    box(brass, w + 0.16, 0.14, w + 0.16, 0, PLINTH - 0.2, 0);
    box(velvet, w - 0.1, 0.12, w - 0.1, 0, PLINTH - 0.06, 0);
    // Shisha quti va ingichka jez hoshiya
    for (const a of [-1, 1]) {
      for (const b of [-1, 1]) box(brass, 0.09, h, 0.09, (a * w) / 2, PLINTH + h / 2, (b * w) / 2);
      box(glass, 0.03, h, w, (a * w) / 2, PLINTH + h / 2, 0);
      box(glass, w, h, 0.03, 0, PLINTH + h / 2, (a * w) / 2);
      box(brass, w, 0.09, 0.09, 0, PLINTH + h, (a * w) / 2);
      box(brass, 0.09, 0.09, w, (a * w) / 2, PLINTH + h, 0);
    }
    box(base, w - 0.05, 0.3, w - 0.05, 0, PLINTH + h + 0.18, 0);
    box(lamp, w - 1.6, 0.05, w - 1.6, 0, PLINTH + h + 0.01, 0);

    // Lavha: nomi va nechta yutilgani
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(5.8, 2.32),
      new THREE.MeshBasicMaterial({
        transparent: true,
        map: canvasTexture(1280, 512, (c) => {
          c.textAlign = "center";
          c.fillStyle = "#e9bd62";
          c.font = `400 300px ${fonts.display}`;
          c.fillText(String(t.wins.length), 640, 290);
          c.fillStyle = "#f3e7d2";
          c.font = `400 104px ${fonts.display}`;
          c.fillText(t.label.toUpperCase(), 640, 455);
        }),
      }),
    );
    plate.position.set(0, PLINTH - 1.9, w / 2 + 0.03);
    root.add(plate);

    const blob = new THREE.Mesh(new THREE.PlaneGeometry(5, 5).rotateX(-Math.PI / 2), shade);
    blob.position.y = PLINTH + 0.02;
    root.add(blob);

    const trophy = BUILDERS[t.id](fonts);
    trophy.position.y = PLINTH + 0.03;
    trophy.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (m) lit(m, 1);
    });
    root.add(trophy);
    const top = new THREE.Box3().setFromObject(trophy).max.y - PLINTH;

    const spot = new THREE.SpotLight("#fff1dc", 420, 40, 0.62, 0.7, 2);
    spot.position.set(0, PLINTH + h + 9, 6);
    spot.target = trophy;
    const wash = new THREE.PointLight("#ff8f78", 34, 16, 1.8);
    wash.position.set(0, 14, -6.2);
    root.add(spot, wash);

    // Bosish uchun ko'rinmas quti
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(w, h + PLINTH, w).translate(0, (h + PLINTH) / 2, 0),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    root.add(hit);
    return { id: t.id, x, trophy, hit, top, speed: 0, idle: true };
  });

  /* ---------- Kamera ---------- */
  let current: (typeof slots)[number] | null = null;
  const inset = { right: 0, bottom: 0 };
  const view = { x: 0, y: 11, w: ROW + CASE.w, h: 15, pitch: 0.06, right: 0, bottom: 0 };
  const goal = { ...view };
  let zoom = 1, zoomGoal = 1;
  let dirty = true;
  let W = 1, H = 1;

  const aim = (instant: boolean) => {
    if (current) {
      Object.assign(goal, { x: current.x, y: PLINTH + current.top / 2, w: 7, h: current.top + 1.6, pitch: 0.1 });
    } else {
      Object.assign(goal, { x: 0, y: 11, w: ROW + CASE.w + 4.5, h: 17.5, pitch: 0.06 });
    }
    goal.right = current ? inset.right : 0;
    goal.bottom = current ? inset.bottom : 0;
    if (instant || reducedMotion) {
      Object.assign(view, goal);
      zoom = zoomGoal;
    }
    dirty = true;
  };

  const place = () => {
    const vw = Math.max(80, W - view.right), vh = Math.max(80, H - view.bottom);
    const tan = Math.tan((FOV * Math.PI) / 360);
    const dist = Math.max((view.h / 2 / tan) * (H / vh), (view.w / 2 / tan) * (H / vw)) * zoom + 2.5;
    camera.position.set(view.x, view.y + Math.sin(view.pitch) * dist, Math.cos(view.pitch) * dist);
    camera.lookAt(view.x, view.y, 0);
    camera.setViewOffset(W, H, view.right / 2, view.bottom / 2, W, H);
  };

  /* ---------- Boshqaruv ---------- */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const pick = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(slots.map((s) => s.hit), false);
    return slots.find((s) => s.hit === hits[0]?.object) ?? null;
  };

  const fingers = new Map<number, { x: number; y: number }>();
  let held: (typeof slots)[number] | null = null;
  let moved = 0, pinch = 0;
  const span = () => {
    const [a, b] = [...fingers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const setZoom = (z: number) => {
    zoomGoal = clamp(z, 0.45, 1.25);
    if (reducedMotion) zoom = zoomGoal;
    dirty = true;
  };

  const onDown = (e: PointerEvent) => {
    canvas.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.size === 1) {
      moved = 0;
      held = current ?? pick(e);
      if (held) {
        held.speed = 0;
        held.idle = false;
      }
    } else if (fingers.size === 2) {
      pinch = span();
      moved = 99;
    }
  };
  const onMove = (e: PointerEvent) => {
    const f = fingers.get(e.pointerId);
    if (!f) {
      if (e.pointerType === "mouse") canvas.style.cursor = current ? "" : pick(e) ? "pointer" : "default";
      return;
    }
    const dx = e.clientX - f.x, dy = e.clientY - f.y;
    f.x = e.clientX;
    f.y = e.clientY;
    if (fingers.size === 2) {
      const d = span();
      if (current && d > 0) setZoom((zoomGoal * pinch) / d);
      pinch = d;
      return;
    }
    moved += Math.hypot(dx, dy);
    if (!held || moved < 5) return;
    held.trophy.rotation.y += dx * 0.009;
    held.speed = clamp(dx * 0.4, -7, 7);
    if (current) {
      goal.pitch = clamp(goal.pitch + dy * 0.004, -0.12, 0.75);
      if (reducedMotion) view.pitch = goal.pitch;
    }
    dirty = true;
  };
  const onUp = (e: PointerEvent) => {
    if (!fingers.delete(e.pointerId)) return;
    if (e.type === "pointerup" && moved < 6 && !fingers.size) {
      const s = pick(e);
      if (s && s !== current) opts.onPick(s.id);
    }
    if (!fingers.size) {
      if (held && reducedMotion) held.speed = 0;
      held = null;
    }
  };
  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    if (current) setZoom(zoomGoal * Math.exp(clamp(e.deltaY, -80, 80) * 0.0022));
  };
  const spin = (dir: number) => {
    for (const s of current ? [current] : slots) {
      s.idle = false;
      if (reducedMotion) s.trophy.rotation.y += dir * 0.4;
      else s.speed = dir * 2.2;
    }
    dirty = true;
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      spin(e.key === "ArrowLeft" ? -1 : 1);
    }
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("keydown", onKey);

  const resize = () => {
    W = host.clientWidth || 1;
    H = host.clientHeight || 1;
    renderer.setSize(W, H);
    camera.aspect = W / H;
    dirty = true;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();
  aim(true);

  /* ---------- Sikl: faqat biror narsa qimirlaganda chiziladi ---------- */
  let prev = performance.now();
  renderer.setAnimationLoop((now: number) => {
    const dt = clamp((now - prev) / 1000, 0, 0.05);
    prev = now;
    const k = 1 - Math.exp(-dt * 4.2);
    for (const key of Object.keys(view) as (keyof typeof view)[]) {
      if (view[key] === goal[key]) continue;
      view[key] = Math.abs(goal[key] - view[key]) < 0.0004 ? goal[key] : lerp(view[key], goal[key], k);
      dirty = true;
    }
    if (zoom !== zoomGoal) {
      zoom = Math.abs(zoomGoal - zoom) < 0.0004 ? zoomGoal : lerp(zoom, zoomGoal, k * 1.6);
      dirty = true;
    }
    for (const s of slots) {
      if (s === held) {
        s.speed *= Math.exp(-dt * 12);
        continue;
      }
      // Tekkizilmaguncha old tomoni atrofida sekin tebranadi
      if (s.idle) {
        if (current && current !== s) continue;
        const to = reducedMotion ? 0.3 : 0.65 * Math.sin((now / 1000) * 0.42);
        const r = s.trophy.rotation;
        r.y = Math.atan2(Math.sin(r.y), Math.cos(r.y));
        const next = Math.abs(to - r.y) < 0.0005 ? to : lerp(r.y, to, reducedMotion ? 1 : 1 - Math.exp(-dt * 2.4));
        if (next !== r.y) {
          r.y = next;
          dirty = true;
        }
        continue;
      }
      // Qo'yib yuborilgach inersiya bilan to'xtaydi
      s.speed *= Math.exp(-dt * 1.7);
      if (Math.abs(s.speed) < 0.004) continue;
      s.trophy.rotation.y += s.speed * dt;
      dirty = true;
    }
    if (!dirty) return;
    dirty = false;
    place();
    renderer.render(scene, camera);
  });
  if (low) renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

  return {
    focus(id, instant = false) {
      current = slots.find((s) => s.id === id) ?? null;
      for (const s of slots) {
        s.idle = true;
        s.speed = 0;
      }
      zoomGoal = 1;
      canvas.style.cursor = "";
      aim(instant);
    },
    setInset(right, bottom) {
      if (inset.right === right && inset.bottom === bottom) return;
      Object.assign(inset, { right, bottom });
      aim(false);
    },
    spin,
    dispose() {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      disposeTree(scene);
      env.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
