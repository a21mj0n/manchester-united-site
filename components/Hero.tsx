import { CalendarDays, UserPlus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import Counter from "./Counter";
import HeroDepth from "./HeroDepth";
import NextMatch, { type NextMatchProps } from "./NextMatch";

const STATS = [
  { value: 20, label: "Angliya chempioni" },
  { value: 3, label: "Chempionlar ligasi" },
  { value: 13, label: "FA Kubogi" },
  { value: 1878, label: "Tashkil topgan yil" },
];

const TICKER =
  "GLORY GLORY MAN UNITED ★ THEATRE OF DREAMS ★ OLD TRAFFORD ★ SIR ALEX FERGUSON ★ CLASS OF '92 ★ RED DEVILS UZBEKISTAN ★";

/** Birinchi ekran: skriptni kutmasdan darhol ko'rinadi (reveal yo'q). */
export default function Hero({ next }: { next: NextMatchProps }) {
  return (
    <section className="hero" id="hero">
      <HeroDepth />
      <div className="hero__bg" aria-hidden="true">
        {/* Surat: Diego.Rabanaque, CC0 —
            commons.wikimedia.org/wiki/File:Córner_Sir_Alex_Ferguson.jpg */}
        <Image
          className="hero__photo"
          src="/hero/old-trafford-fans.webp"
          alt=""
          fill
          preload
          sizes="100vw"
          quality={75}
        />
        <div className="hero__glow" />
        <div className="hero__stripes" />
      </div>

      <div className="container hero__inner">
        <div className="hero__content">
          <span className="badge">🇺🇿 O&apos;zbekistondagi muxlislar uyushmasi</span>
          <h1 className="hero__title">
            <span className="line">GLORY GLORY</span>{" "}
            <span className="line line--accent">MAN UNITED</span>
          </h1>
          <p className="hero__text">
            Old Traffordgacha 5 700 km. Lekin yurak masofani tanimaydi. O&apos;yinlar,
            tarkib, tarix va birgalikda o&apos;tkaziladigan tomoshalar — hammasi shu yerda.
          </p>
          <div className="hero__actions">
            <Link href="/fanclub" className="btn btn--primary">
              <UserPlus size={18} aria-hidden="true" />
              Fan-klubga qo&apos;shilish
            </Link>
            <Link href="/matches" className="btn btn--ghost">
              <CalendarDays size={18} aria-hidden="true" />
              Barcha o&apos;yinlar
            </Link>
          </div>
        </div>

        <NextMatch {...next} />

        <ul className="hero__stats">
          {STATS.map((s) => (
            <li key={s.label}>
              <Counter to={s.value} />
              <span>{s.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="ticker" aria-hidden="true">
        <div className="ticker__track">
          <span>{TICKER}</span>
          <span>{TICKER}</span>
        </div>
      </div>
    </section>
  );
}
