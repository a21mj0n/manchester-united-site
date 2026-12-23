"use client";

import { useEffect } from "react";

/**
 * Sichqoncha harakatiga qarab hero qatlamlari turlicha siljiydi.
 * Faqat --px/--py (-1…1) o'zgaruvchilarini yozadi, qolgani CSS'da.
 * Sensorli ekranda va «kam harakat» rejimida ishlamaydi.
 */
export default function HeroDepth() {
  useEffect(() => {
    const hero = document.getElementById("hero");
    const allowed = window.matchMedia(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    if (!hero || !allowed.matches) return;

    let raf = 0;
    const set = (x: number, y: number) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        hero.style.setProperty("--px", x.toFixed(3));
        hero.style.setProperty("--py", y.toFixed(3));
      });
    };
    const onMove = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    };
    const onLeave = () => set(0, 0);

    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return null;
}
