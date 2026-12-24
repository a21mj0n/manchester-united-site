import Link from "next/link";

import type { FormMatch } from "@/types/football";

/** Ustun shu bahodan boshlanadi: amalda reyting 5 dan past tushmaydi */
const FLOOR = 5;
const CEILING = 10;

const SHOWN = 10;

function describe(m: FormMatch): string {
  const extras = [
    `${m.minutes} daqiqa`,
    m.goals > 0 && `${m.goals} gol`,
    m.assists > 0 && `${m.assists} golli uzatma`,
  ].filter(Boolean);
  return `${m.opponent} (${m.isHome ? "uyda" : "safarda"}) ${m.score}, ${m.competition}: reyting ${m.rating.toFixed(1)}, ${extras.join(", ")}`;
}

/** So'nggi o'yinlar reytingi; ustun o'yin sahifasiga olib boradi. */
export default function FormChart({ form }: { form: FormMatch[] }) {
  return (
    <>
      <ol className="form-chart">
        {form.slice(-SHOWN).map((m) => {
          const height = Math.max(4, ((m.rating - FLOOR) / (CEILING - FLOOR)) * 100);
          const involved = m.goals + m.assists > 0;
          return (
            <li key={m.fixtureId}>
              <Link href={`/matches/${m.fixtureId}`} title={describe(m)} aria-label={describe(m)}>
                <span className="form-chart__track">
                  <b>{m.rating.toFixed(1)}</b>
                  <i className={involved ? "is-involved" : undefined} style={{ height: `${height}%` }} />
                </span>
                <span className="form-chart__team">{m.opponent}</span>
                <small>{m.score}</small>
              </Link>
            </li>
          );
        })}
      </ol>
      <p className="form-chart__legend">
        <i aria-hidden="true" /> gol yoki golli uzatma qilgan o&apos;yini
      </p>
    </>
  );
}
