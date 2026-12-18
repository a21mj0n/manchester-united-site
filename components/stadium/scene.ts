/** Sahna: yorug'lik, kamera rejimlari, yurish va chizish sikli. */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { buildBowl, ringDistance, tierY, TIERS, toTunnel, TUNNEL, fromTunnel } from "./bowl";
import { claddingTexture } from "./kit";
import {
  buildFacades, buildInterior, buildPitch, buildRoof, buildSurroundings, type Glow,
} from "./structure";
import type { View, Zone } from "./views";

export interface StadiumApi {
  goTo(view: View, instant?: boolean): void;
  setNight(on: boolean): void;
  /** Joystik: x — yonga, y — oldinga, -1…1 */
  setStick(x: number, y: number): void;
  dispose(): void;
}

const EYE = 1.7;
const V = (p: [number, number, number]) => new THREE.Vector3(...p);

export function createStadium(
  host: HTMLElement,
  opts: { low: boolean; reducedMotion: boolean },
): StadiumApi {
  const { low } = opts;
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, low ? 1.5 : 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  host.appendChild(renderer.domElement);
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute("aria-label", "Old Trafford stadionining 3D modeli");

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog("#c8d8e4", 420, 900);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1800);
  camera.rotation.order = "YXZ";

  /* ---------- Osmon ---------- */
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(1500, 24, 12),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() } },
      vertexShader: "varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "uniform vec3 top;uniform vec3 low;varying vec3 p;void main(){gl_FragColor=vec4(mix(low,top,pow(max(p.y,0.),.55)),1.);\n#include <colorspace_fragment>\n}",
    }),
  );
  scene.add(sky);

  /* ---------- Yorug'lik ---------- */
  const hemi = new THREE.HemisphereLight("#e6f0ff", "#8a7d70", 1.5);
  const sun = new THREE.DirectionalLight("#fff3dd", 2.6);
  sun.position.set(75, 180, 95);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(low ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -165, right: 165, top: 150, bottom: -150, near: 20, far: 420 });
  sun.shadow.normalBias = 0.35;
  scene.add(hemi, sun);
  // Projektorlar tom qirrasidan pastda: tashqi devorlarga tushmaydi
  const flood: THREE.PointLight[] = [];
  for (const x of [-38, 0, 38])
    for (const z of [-26, 26]) {
      const l = new THREE.PointLight("#f4f7ff", 0, 110, 1);
      l.position.set(x, 21, z);
      flood.push(l);
    }
  const plaza = new THREE.PointLight("#ffc98a", 0, 90, 1);
  plaza.position.set(152, 14, 0);
  scene.add(...flood, plaza);

  /* ---------- Model ---------- */
  const glow: Glow = { mats: [], labels: [] };
  const side = THREE.DoubleSide;
  buildPitch(scene, low, glow);
  buildBowl(scene, {
    concrete: new THREE.MeshLambertMaterial({ color: "#8c8680", side }),
    steps: new THREE.MeshLambertMaterial({ color: "#d3cfc6" }),
    seat: new THREE.MeshLambertMaterial({ side }),
    dark: new THREE.MeshLambertMaterial({ color: "#151517", side }),
    white: new THREE.MeshLambertMaterial({ map: claddingTexture("#f0f0ee", "#e2e2e0"), side }),
  }, low);
  buildInterior(scene, glow);
  buildRoof(scene, glow);
  buildFacades(scene, glow);
  buildSurroundings(scene, low, glow);
  // Model qimirlamaydi: matritsalarni har kadrda qayta hisoblash shart emas
  scene.traverse((o) => {
    if (o === scene) return;
    o.updateMatrix();
    o.matrixAutoUpdate = false;
  });
  scene.updateMatrixWorld(true);

  let dirty = true;
  const setNight = (on: boolean) => {
    const u = (sky.material as THREE.ShaderMaterial).uniforms;
    u.top.value.set(on ? "#050a1c" : "#2f76c4");
    u.low.value.set(on ? "#1d2f55" : "#cfe0ee");
    (scene.fog as THREE.Fog).color.set(on ? "#16233f" : "#c8d8e4");
    hemi.color.set(on ? "#7f9bd6" : "#e6f0ff");
    hemi.groundColor.set(on ? "#2a2630" : "#b3a89c");
    hemi.intensity = on ? 0.7 : 2.7;
    sun.color.set(on ? "#8fa8e0" : "#fff3dd");
    sun.intensity = on ? 0.25 : 2.3;
    flood.forEach((l) => (l.intensity = on ? 34 : 0));
    plaza.intensity = on ? 16 : 0;
    for (const g of glow.mats) g.mat.emissiveIntensity = on ? g.night : g.day;
    for (const m of glow.labels) (m as THREE.MeshLambertMaterial).emissiveIntensity = on ? 0.95 : 0.45;
    renderer.shadowMap.needsUpdate = true;
    dirty = true;
  };
  setNight(false);

  /* ---------- Kamera ---------- */
  const orbit = new OrbitControls(camera, canvas);
  orbit.enableDamping = true;
  orbit.minDistance = 45;
  orbit.maxDistance = 420;
  orbit.maxPolarAngle = 1.5;
  orbit.enablePan = false;
  orbit.autoRotateSpeed = 0.45;

  let zone: Zone = "orbit";
  let yaw = 0, pitch = 0, fov = 50, baseFov = 50;
  let eyeY = EYE;
  const keys = new Set<string>();
  const stick = { x: 0, y: 0 };
  const euler = new THREE.Euler(0, 0, 0, "YXZ");

  type Flight = { curve: THREE.Curve<THREE.Vector3>; q0: THREE.Quaternion; q1: THREE.Quaternion; t: number; dur: number; view: View };
  let flight: Flight | null = null;

  const lookQuat = (from: THREE.Vector3, to: THREE.Vector3) =>
    new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(from, to, camera.up));

  const land = (v: View) => {
    flight = null;
    zone = v.zone;
    camera.position.copy(V(v.pos));
    eyeY = camera.position.y;
    camera.quaternion.copy(lookQuat(camera.position, V(v.look)));
    euler.setFromQuaternion(camera.quaternion);
    yaw = euler.y;
    pitch = euler.x;
    const isOrbit = zone === "orbit";
    orbit.enabled = isOrbit;
    orbit.target.copy(isOrbit ? V(v.look) : new THREE.Vector3());
    orbit.autoRotate = isOrbit && !opts.reducedMotion;
    canvas.dataset.zone = zone;
    canvas.dataset.view = v.id; // kamera yetib keldi
    dirty = true;
  };

  const isOut = (z: Zone) => z === "orbit" || z === "outside";
  const goTo = (v: View, instant = false) => {
    orbit.enabled = false;
    keys.clear();
    if (instant || opts.reducedMotion) {
      fov = baseFov;
      land(v);
      return;
    }
    const a = camera.position.clone(), b = V(v.pos);
    const path = [a];
    const [mx, mz] = fromTunnel(-5, 0);
    const mouth = new THREE.Vector3(mx, 2, mz);
    if (zone === "tunnel" && v.zone !== "tunnel" && toTunnel(a.x, a.z).along > -3) path.push(mouth);
    // Ichkari/tashqari o'tishda tom ustidan oshib tushiladi
    if (isOut(zone) !== isOut(v.zone)) {
      const out = isOut(zone) ? a : b;
      const over = out.clone().multiplyScalar(0.45).setY(Math.max(72, out.y * 0.8));
      const hole = new THREE.Vector3(0, 30, 0);
      path.push(...(isOut(zone) ? [over, hole] : [hole, over]));
    } else if (!isOut(v.zone)) {
      path.push(a.clone().add(b).multiplyScalar(0.28).setY(Math.max(9, (a.y + b.y) / 2)));
    } else if (a.distanceTo(b) > 40) {
      path.push(a.clone().add(b).multiplyScalar(0.6).setY(Math.max(60, a.y, b.y) * 0.9));
    }
    if (v.zone === "tunnel" && zone !== "tunnel") path.push(mouth);
    path.push(b);
    const curve = new THREE.CatmullRomCurve3(path, false, "centripetal");
    const dur = THREE.MathUtils.clamp(curve.getLength() / 70, 1.6, 4.2);
    flight = { curve, q0: camera.quaternion.clone(), q1: lookQuat(b, V(v.look)), t: 0, dur, view: v };
  };

  /* ---------- Yurish ---------- */
  const tierOf = (z: Zone) => TIERS.find((t) => t.id === z);
  const move = (dt: number) => {
    let f = stick.y, r = stick.x;
    if (keys.has("KeyW") || keys.has("ArrowUp")) f += 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) f -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) r += 1;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) r -= 1;
    const l = Math.hypot(f, r);
    if (l > 0.05) {
      const speed = (keys.has("ShiftLeft") || keys.has("ShiftRight") ? 14 : zone === "outside" ? 9 : 6) * dt * Math.min(1, l);
      const sx = (-Math.sin(yaw) * f + Math.cos(yaw) * r) / l;
      const sz = (-Math.cos(yaw) * f - Math.sin(yaw) * r) / l;
      const p = camera.position;
      // Devorga tekkanda o'q bo'yicha sirpanib o'tadi
      if (!step(p.x + sx * speed, p.z + sz * speed))
        if (!step(p.x + sx * speed, p.z)) step(p.x, p.z + sz * speed);
    }
    const p = camera.position;
    if (Math.abs(p.y - eyeY) > 0.002) p.y += (eyeY - p.y) * Math.min(1, dt * 12);
  };
  const accept = (x: number, z: number, y: number, to: Zone = zone) => {
    camera.position.x = x;
    camera.position.z = z;
    eyeY = y + EYE;
    if (to !== zone) canvas.dataset.zone = to;
    zone = to;
    return true;
  };
  const step = (x: number, z: number): boolean => {
    const d = ringDistance(x, z);
    if (zone === "outside") {
      // Stadion tashqi chegarasi va atrof chekkasi
      const inside = Math.abs(x) < 134 && z > -113 && z < 90;
      const statue = Math.abs(x - 171) < 2 && Math.abs(z) < 3.4;
      if (inside || statue || Math.abs(x) > 290 || z > 93 || z < -118) return false;
      return accept(x, z, 0);
    }
    const tn = toTunnel(x, z), now = toTunnel(camera.position.x, camera.position.z);
    if (zone === "tunnel") {
      if (tn.along < -2.5) return accept(x, z, 0, "lower");
      if (Math.abs(tn.side) > TUNNEL.half - 0.4 || tn.along > TUNNEL.length - 0.6) return false;
      return accept(x, z, 0);
    }
    if (zone === "lower") {
      // Tunnelga faqat og'zidan kiriladi, devorlari tashqaridan yopiq
      if (tn.along > -2.5 && tn.along < 9.5 && Math.abs(tn.side) < TUNNEL.half + 1.2) {
        if (now.along <= -2.5 && Math.abs(tn.side) < TUNNEL.half - 0.4) return accept(x, z, 0, "tunnel");
        return false;
      }
      if (d > 24.4) return false;
      return accept(x, z, d < 0 ? 0 : tierY(tierOf("lower")!, d));
    }
    const t = tierOf(zone);
    if (!t || d < t.d0 + 0.3 || d > t.d0 + (t.rows - 0.5) * 0.8) return false;
    if (zone === "second" && z > 44) return false;
    if (zone === "second" && Math.abs(x) < 62 && z < 0 && d > 37.5) return false;
    if ((zone === "third" || zone === "south") && Math.abs(x) > 60) return false;
    return accept(x, z, tierY(t, d));
  };

  /* ---------- Boshqaruv ---------- */
  const pointers = new Map<number, { x: number; y: number }>();
  let pinch = 0;
  const looking = () => zone !== "orbit" && !flight;
  const zoom = (k: number) => {
    fov = THREE.MathUtils.clamp(fov * k, 22, baseFov + 12);
    dirty = true;
  };
  const onDown = (e: PointerEvent) => {
    orbit.autoRotate = false;
    canvas.focus({ preventScroll: true });
    if (!looking()) return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    pinch = 0;
  };
  const onMove = (e: PointerEvent) => {
    const prev = pointers.get(e.pointerId);
    if (!prev || !looking()) return;
    if (pointers.size === 1) {
      const k = (camera.fov / 50) * 0.0034;
      yaw += (e.clientX - prev.x) * k;
      pitch = THREE.MathUtils.clamp(pitch + (e.clientY - prev.y) * k, -1.35, 1.35);
    }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch) zoom(pinch / dist);
      pinch = dist;
    }
  };
  const onUp = (e: PointerEvent) => {
    pointers.delete(e.pointerId);
    pinch = 0;
  };
  const onWheel = (e: WheelEvent) => {
    orbit.autoRotate = false;
    if (!looking()) return;
    e.preventDefault();
    zoom(1 + THREE.MathUtils.clamp(e.deltaY, -60, 60) * 0.0015);
  };
  const MOVE = /^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/;
  const onKey = (e: KeyboardEvent) => {
    if (!MOVE.test(e.code) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.type === "keyup") {
      keys.delete(e.code);
      return;
    }
    if (zone === "orbit") return;
    if (e.code.startsWith("Arrow")) e.preventDefault();
    keys.add(e.code);
  };
  const onBlur = () => keys.clear();
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKey);
  window.addEventListener("keyup", onKey);
  window.addEventListener("blur", onBlur);

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    const was = baseFov;
    baseFov = w < h ? 66 : 50; // tik ekranda kengroq ko'rinish
    if (fov === was) fov = baseFov;
    dirty = true;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  /* ---------- Sikl: faqat biror narsa o'zgarganda chiziladi ---------- */
  const last = new THREE.Matrix4();
  let prev = performance.now();
  renderer.setAnimationLoop((now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - prev) / 1000));
    prev = now;
    if (flight) {
      const f = flight;
      f.t = Math.min(1, f.t + dt / f.dur);
      const e = f.t * f.t * (3 - 2 * f.t);
      camera.position.copy(f.curve.getPoint(e));
      camera.quaternion.slerpQuaternions(f.q0, f.q1, e);
      fov += (baseFov - fov) * Math.min(1, dt * 4);
      if (f.t >= 1) land(f.view);
    } else if (zone === "orbit") {
      orbit.update(dt);
    } else {
      move(dt);
      camera.quaternion.setFromEuler(euler.set(pitch, yaw, 0));
    }
    const near = camera.position.y > 45 ? 3 : 0.12;
    if (camera.near !== near || Math.abs(camera.fov - fov) > 0.001) {
      camera.near = near;
      camera.fov = fov;
      camera.updateProjectionMatrix();
      dirty = true;
    }
    camera.updateMatrixWorld();
    if (dirty || !camera.matrixWorld.equals(last)) {
      dirty = false;
      last.copy(camera.matrixWorld);
      renderer.render(scene, camera);
    }
  });

  return {
    goTo,
    setNight,
    setStick(x, y) {
      stick.x = x;
      stick.y = y;
    },
    dispose() {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      orbit.dispose();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      window.removeEventListener("blur", onBlur);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mats = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
        for (const x of mats) {
          (x as THREE.MeshLambertMaterial).map?.dispose();
          x.dispose();
        }
        if (o instanceof THREE.InstancedMesh) o.dispose();
      });
      sun.shadow.map?.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
