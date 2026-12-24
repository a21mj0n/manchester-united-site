import { ChevronDown } from "lucide-react";

import { competitionLabel } from "@/config/football";
import { type AggregatedStats, aggregateStats } from "@/lib/football/compare";
import type { PlayerCompetitionStats } from "@/types/football";

type Row = [label: string, value: (s: AggregatedStats) => string | number];

const pair = (a: number, b: number) => (b > 0 ? `${a} / ${b}` : "0");

const ATTACK: Row[] = [
  ["Gollar", (s) => s.goals],
  ["Golli uzatmalar", (s) => s.assists],
  ["Zarbalar (aniq)", (s) => (s.shots > 0 ? `${s.shots} (${s.shotsOn})` : "0")],
  ["Kalit uzatmalar", (s) => s.keyPasses],
  ["Dribling (muvaffaqiyatli / jami)", (s) => pair(s.dribblesWon, s.dribbleAttempts)],
];

const DEFENCE: Row[] = [
  ["To'p olib qo'yish", (s) => s.tackles],
  ["Uzatmani kesish", (s) => s.interceptions],
  ["Yakkama-yakka (yutgan / jami)", (s) => pair(s.duelsWon, s.duelsTotal)],
];

const KEEPER: Row[] = [
  ["Seyvlar", (s) => s.saves],
  ["O'tkazib yuborilgan gollar", (s) => s.conceded],
];

/** Har o'rin uchun eng muhim ko'rsatkichlar yuqorida turadi */
function rowsFor(position: string | null): Row[] {
  const main =
    position === "Goalkeeper"
      ? KEEPER
      : position === "Defender"
        ? [...DEFENCE, ...ATTACK]
        : [...ATTACK, ...DEFENCE];
  return [
    ["O'yinlar (asosiy tarkibda)", (s) => `${s.appearances} (${s.lineups})`],
    ["Daqiqalar", (s) => s.minutes],
    ["Reyting", (s) => s.rating?.toFixed(2) ?? "—"],
    ...main,
    ["Uzatma aniqligi", (s) => (s.passAccuracy === null ? "—" : `${Math.round(s.passAccuracy)}%`)],
    ["Kartochkalar (sariq / qizil)", (s) => `${s.yellow} / ${s.red}`],
  ];
}

interface Props {
  title: string;
  stats: PlayerCompetitionStats[];
  position: string | null;
  /** Yig'ilgan holda turadi (terma jamoa) */
  collapsed?: boolean;
}

/** Bitta jamoadagi mavsum: qatorlar — ko'rsatkichlar, ustunlar — musobaqalar. */
export default function SeasonTable({ title, stats, position, collapsed = false }: Props) {
  const columns = [
    ...(stats.length > 1 ? [{ name: "Jami", totals: aggregateStats(stats) }] : []),
    ...stats.map((s) => ({ name: competitionLabel(s.competition), totals: aggregateStats([s]) })),
  ];

  const table = (
    <div className="season-table" tabIndex={0} role="region" aria-label={`${title}: statistika jadvali`}>
      <table>
        <thead>
          <tr>
            <th scope="col">Ko&apos;rsatkich</th>
            {columns.map((c) => (
              <th key={c.name} scope="col">
                {c.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rowsFor(position).map(([label, value]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {columns.map((c) => (
                <td key={c.name}>{value(c.totals)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  if (collapsed) {
    return (
      <details className="detail-block season-more">
        <summary>
          <h2>{title}</h2>
          <ChevronDown size={20} aria-hidden="true" />
        </summary>
        {table}
      </details>
    );
  }
  return (
    <section className="detail-block">
      <h2>{title}</h2>
      {table}
    </section>
  );
}
