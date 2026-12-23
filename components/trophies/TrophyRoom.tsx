"use client";

import { ArrowLeft, RotateCcw, RotateCw } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { TROPHIES, type TrophyId } from "@/lib/trophies";
import type { TrophyRoomApi } from "./scene";
import s from "./trophies.module.css";

const NARROW = "(max-width: 820px)";

export default function TrophyRoom() {
  const host = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const tabs = useRef<HTMLElement>(null);
  const api = useRef<TrophyRoomApi | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [id, setId] = useState<TrophyId | null>(null);
  const trophy = TROPHIES.find((t) => t.id === id);

  useEffect(() => {
    let dead = false;
    // Havoladagi #chempionlar-ligasi kabi belgi o'sha kubokni ochadi.
    // Tor ekranda hamma vitrinalar juda mayda chiqadi — birinchisidan boshlaymiz.
    const hash = window.location.hash.slice(1);
    const first =
      TROPHIES.find((t) => t.id === hash)?.id ??
      (window.matchMedia(NARROW).matches ? TROPHIES[0].id : null);
    setId(first);

    const css = getComputedStyle(document.documentElement);
    const fonts = {
      display: css.getPropertyValue("--font-anton").trim() || "Impact, sans-serif",
      text: css.getPropertyValue("--font-inter").trim() || "Arial, sans-serif",
    };
    // three.js faqat shu sahifada va faqat brauzerda yuklanadi
    Promise.all([
      import("./scene"),
      // Kubokdagi yozuvlar canvas'da chiziladi: shrift oldindan tayyor bo'lsin
      document.fonts.load(`400 40px ${fonts.display}`).catch(() => null),
      document.fonts.load(`600 40px ${fonts.text}`).catch(() => null),
    ])
      .then(async ([{ createTrophyRoom }]) => {
        await new Promise((r) => setTimeout(r, 30));
        if (dead || !host.current) return;
        api.current = createTrophyRoom(host.current, {
          low: window.matchMedia(`(pointer: coarse), ${NARROW}`).matches,
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          fonts,
          onPick: setId,
        });
        setState("ready");
      })
      .catch((e) => {
        console.error("Kuboklar xonasi ochilmadi", e);
        if (!dead) setState("error");
      });
    return () => {
      dead = true;
      api.current?.dispose();
      api.current = null;
    };
  }, []);

  const shown = useRef(false);
  useEffect(() => {
    if (state !== "ready") return;
    api.current?.focus(id, !shown.current);
    shown.current = true;
    // Telefonda tanlangan tugma ko'rinib tursin
    tabs.current?.querySelector("[aria-pressed=true]")?.scrollIntoView({ block: "nearest", inline: "center" });
    window.history.replaceState(window.history.state, "", id ? `#${id}` : window.location.pathname);
  }, [id, state]);

  // Panel qancha joy egallasa, kubok qolgan qismning o'rtasiga suriladi
  useEffect(() => {
    const el = panel.current;
    if (!el || state !== "ready") return;
    const measure = () => {
      const b = el.getBoundingClientRect();
      if (window.matchMedia(NARROW).matches) api.current?.setInset(0, window.innerHeight - b.top);
      else api.current?.setInset(window.innerWidth - b.left, window.innerHeight <= 480 ? 56 : 0);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    measure();
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [id, state]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !window.matchMedia(NARROW).matches) setId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <main className={s.root}>
      <div className={s.canvas} ref={host} />

      {state !== "ready" && (
        <div className={s.cover} role="status">
          {state === "loading" ? (
            <>
              <span className={s.spinner} aria-hidden="true" />
              <p>Vitrinalar ochilmoqda…</p>
            </>
          ) : (
            <p>
              3D ko&apos;rinish ochilmadi: brauzeringizda WebGL o&apos;chirilgan yoki
              qo&apos;llab-quvvatlanmaydi. Yutilgan yillarni pastdagi tugmalar orqali
              ko&apos;rishingiz mumkin.
            </p>
          )}
        </div>
      )}

      <div className={s.top}>
        <Link href="/history" className={s.button}>
          <ArrowLeft size={16} aria-hidden="true" />
          Klub tarixi
        </Link>
      </div>

      {!trophy && state !== "loading" && (
        <div className={s.intro}>
          <h1>Kuboklar xonasi</h1>
          <p>Kubokni bosing: qaysi yillarda yutilgani chiqadi.</p>
        </div>
      )}

      {trophy && state !== "loading" && (
        <aside className={s.panel} ref={panel} key={trophy.id} aria-label={trophy.title}>
          <div className={s.head}>
            <b className={s.count}>{trophy.wins.length}</b>
            <h1>{trophy.title}</h1>
          </div>
          <div className={s.scroll} tabIndex={0} role="region" aria-label="Yutilgan yillar">
            <p>{trophy.about}</p>
            <ol className={s.wins}>
              {trophy.wins.map((w) => (
                <li key={w.year}>
                  <b>{w.year}</b>
                  {w.text && <span>{w.text}</span>}
                </li>
              ))}
            </ol>
            {trophy.note && <p>{trophy.note}</p>}
            <p className={s.fine}>3D model sayt uchun qo&apos;lda yasalgan, rasmiy nusxa emas.</p>
          </div>
        </aside>
      )}

      {state !== "loading" && (
        <nav className={s.tabs} ref={tabs} aria-label="Kuboklar">
          <button
            type="button"
            className={`${s.all} ${id ? "" : s.active}`}
            aria-pressed={!id}
            onClick={() => setId(null)}
          >
            Hammasi
          </button>
          {TROPHIES.map((t) => (
            <button
              key={t.id}
              type="button"
              className={t.id === id ? s.active : undefined}
              aria-pressed={t.id === id}
              onClick={() => setId(t.id)}
            >
              {t.label}
            </button>
          ))}
          {state === "ready" && (
            <span className={s.spin}>
              <button type="button" aria-label="Chapga aylantirish" onClick={() => api.current?.spin(-1)}>
                <RotateCcw size={17} aria-hidden="true" />
              </button>
              <button type="button" aria-label="O'ngga aylantirish" onClick={() => api.current?.spin(1)}>
                <RotateCw size={17} aria-hidden="true" />
              </button>
            </span>
          )}
        </nav>
      )}
    </main>
  );
}
