import { Box } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

/** 3D stadionga chaqiruvchi banner. Sahifani og'irlashtirmaslik uchun rasm. */
export default function StadiumBanner() {
  return (
    <section className="section stadium-banner" aria-label="Old Trafford 3D">
      <div className="container">
        <Link href="/stadium" className="stadium-banner__card reveal">
          <Image
            src="/stadium/old-trafford-night.webp"
            alt="Old Trafford stadionining 3D modeli, kechki yoritishda"
            fill
            sizes="(max-width: 1200px) 100vw, 1156px"
          />
          <div className="stadium-banner__text">
            <span className="tag tag--gold">3D</span>
            <h2>Old Traffordni aylanib chiqing</h2>
            <p>Tribunalar, o&apos;yinchilar tunneli, maydon markazi — bevosita brauzerda.</p>
            <span className="btn btn--primary">
              <Box size={18} aria-hidden="true" />
              Stadionni ochish
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}
