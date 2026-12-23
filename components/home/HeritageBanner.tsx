import { ArrowRight, Trophy } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { TROPHIES } from "@/lib/trophies";
import type { Legend, TimelineItem } from "@/lib/types";

/** Shu yillar bannerda ko'rsatiladi, qolgani /history sahifasida */
const KEY_YEARS = ["1878", "1968", "1999", "2008"];

/** Tarix va afsonalar — bitta banner, ikki yo'nalish. */
export default function HeritageBanner({
  timeline,
  legends,
}: {
  timeline: TimelineItem[];
  legends: Legend[];
}) {
  return (
    <section className="section section--dark" aria-label="Tarix va afsonalar">
      <div className="container">
        <div className="heritage reveal">
          <Link href="/history" className="heritage__half" id="history">
            <h2>Klub tarixi</h2>
            <ul className="heritage__years">
              {timeline
                .filter((t) => KEY_YEARS.includes(t.year))
                .map((t) => (
                  <li key={t.year}>
                    <b>{t.year}</b>
                    {t.title}
                  </li>
                ))}
            </ul>
            <span className="panel__more">
              Yillar bo&apos;ylab <ArrowRight size={15} aria-hidden="true" />
            </span>
          </Link>

          <Link href="/legends" className="heritage__half" id="legends">
            <h2>Afsonalar</h2>
            <div className="heritage__faces">
              {legends
                .filter((l) => l.img)
                .map((l) => (
                  <Image key={l.name} src={l.img!} alt={l.name} width={84} height={84} />
                ))}
            </div>
            <p>Ferguson, Charlton, Best, Kantona — Old Traffordni o&apos;ziga bo&apos;ysundirganlar.</p>
            <span className="panel__more">
              Afsonalar bilan tanishish <ArrowRight size={15} aria-hidden="true" />
            </span>
          </Link>

          <Link href="/trophies" className="heritage__cups">
            <Trophy size={26} aria-hidden="true" />
            <strong>Kuboklar xonasi 3D</strong>
            <span className="heritage__counts">
              {TROPHIES.map((t) => (
                <span key={t.id}>
                  <b>{t.wins.length}</b> {t.label}
                </span>
              ))}
            </span>
            <span className="panel__more">
              Vitrinani ochish <ArrowRight size={15} aria-hidden="true" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
