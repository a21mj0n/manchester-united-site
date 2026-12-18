"use client";

import { ArrowLeft, Maximize, Minimize, Moon, Sun } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import type { StadiumApi } from "./scene";
import s from "./stadium.module.css";
import { VIEWS } from "./views";

export default function StadiumViewer() {
  const root = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<StadiumApi | null>(null);
  const knob = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [view, setView] = useState(VIEWS[0]);
  const [night, setNight] = useState(false);
  const [full, setFull] = useState(false);
  const [canFull, setCanFull] = useState(false);

  useEffect(() => {
    let dead = false;
    // three.js faqat shu sahifada va faqat brauzerda yuklanadi
    import("./scene")
      .then(async ({ createStadium }) => {
        // "Yuklanmoqda" yozuvi chizilib ulgursin — qurish asosiy oqimni band qiladi
        await new Promise((r) => setTimeout(r, 30));
        if (dead || !host.current) return;
        api.current = createStadium(host.current, {
          low: window.matchMedia("(pointer: coarse), (max-width: 820px)").matches,
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        });
        api.current.goTo(VIEWS[0], true);
        setState("ready");
      })
      .catch((e) => {
        console.error("3D stadion ochilmadi", e);
        if (!dead) setState("error");
      });
    setCanFull(Boolean(document.fullscreenEnabled));
    const onFull = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFull);
    return () => {
      dead = true;
      document.removeEventListener("fullscreenchange", onFull);
      api.current?.dispose();
      api.current = null;
    };
  }, []);

  const go = (v: (typeof VIEWS)[number]) => {
    setView(v);
    api.current?.goTo(v);
  };
  const toggleNight = () => {
    api.current?.setNight(!night);
    setNight(!night);
  };
  const toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void root.current?.requestFullscreen();
  };

  // Joystik (sensorli ekranlar uchun)
  const drag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId);
    else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const b = e.currentTarget.getBoundingClientRect(), r = b.width / 2;
    let x = (e.clientX - b.left - r) / r, y = (e.clientY - b.top - r) / r;
    const l = Math.max(1, Math.hypot(x, y));
    x /= l;
    y /= l;
    api.current?.setStick(x, -y);
    if (knob.current) knob.current.style.transform = `translate(${x * 30}px,${y * 30}px)`;
  };
  const release = () => {
    api.current?.setStick(0, 0);
    if (knob.current) knob.current.style.transform = "";
  };

  const walking = view.zone !== "orbit";

  return (
    <main className={s.root} ref={root}>
      <div className={s.canvas} ref={host} />

      {state !== "ready" && (
        <div className={s.cover} role="status">
          {state === "loading" ? (
            <>
              <span className={s.spinner} aria-hidden="true" />
              <p>Stadion qurilmoqda…</p>
            </>
          ) : (
            <p>
              3D model ochilmadi. Brauzeringizda WebGL o&apos;chirilgan yoki
              qo&apos;llab-quvvatlanmaydi: boshqa brauzerda ochib ko&apos;ring.
            </p>
          )}
        </div>
      )}

      <div className={s.top}>
        <Link href="/" className={s.button}>
          <ArrowLeft size={16} aria-hidden="true" />
          Bosh sahifa
        </Link>
        {state === "ready" && (
          <div className={s.tools}>
            <button type="button" className={s.button} onClick={toggleNight}>
              {night ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
              {night ? "Kunduz" : "Kechki o'yin"}
            </button>
            {canFull && (
              <button
                type="button"
                className={s.button}
                onClick={toggleFull}
                aria-label={full ? "To'liq ekrandan chiqish" : "To'liq ekran"}
              >
                {full ? <Minimize size={16} /> : <Maximize size={16} />}
              </button>
            )}
          </div>
        )}
      </div>

      {state === "ready" && (
        <>
          <section className={s.info} aria-live="polite">
            <h1>{view.title}</h1>
            <p>{view.text}</p>
            <p className={s.hint}>
              {walking ? (
                <>
                  <span className={s.mouse}>
                    Sichqonchani bosib suring: atrofga qarash. WASD: yurish, Shift: yugurish.
                  </span>
                  <span className={s.touch}>Barmoq bilan suring: atrofga qarash. Joystik: yurish.</span>
                </>
              ) : (
                "Suring: aylantirish. G'ildirak yoki ikki barmoq: yaqinlashtirish."
              )}
            </p>
          </section>

          {walking && (
            <div
              className={s.stick}
              onPointerDown={drag}
              onPointerMove={drag}
              onPointerUp={release}
              onPointerCancel={release}
              aria-hidden="true"
            >
              <span ref={knob} />
            </div>
          )}

          <nav className={s.views} aria-label="Kuzatuv nuqtalari">
            {VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                className={v.id === view.id ? s.active : undefined}
                aria-pressed={v.id === view.id}
                onClick={() => go(v)}
              >
                {v.label}
              </button>
            ))}
          </nav>
        </>
      )}
    </main>
  );
}
