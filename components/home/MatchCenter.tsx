import { ArrowRight, ChevronRight } from "lucide-react";
import Link from "next/link";

import TeamBadge from "@/components/TeamBadge";
import { MU } from "@/lib/data";
import type { LastMatchInfo } from "@/lib/queries";
import type { Fixture, Standing } from "@/lib/types";

const MONTHS = ["yanvar","fevral","mart","aprel","may","iyun","iyul","avgust","sentabr","oktabr","noyabr","dekabr"];
const TASHKENT_OFFSET_MS = 5 * 60 * 60 * 1000;

function outcome(m: LastMatchInfo): { cls: string; label: string } {
  const isHome = m.home === MU;
  const gf = isHome ? m.homeScore : m.awayScore;
  const ga = isHome ? m.awayScore : m.homeScore;
  if (gf > ga) return { cls: "pill--w", label: "G'alaba" };
  if (gf === ga) return { cls: "pill--d", label: "Durang" };
  return { cls: "pill--l", label: "Mag'lubiyat" };
}

function LastMatch({ match }: { match: LastMatchInfo }) {
  const local = new Date(new Date(match.utcDate).getTime() + TASHKENT_OFFSET_MS);
  const o = outcome(match);

  const body = (
    <>
      <div className="last__label">Oxirgi o&apos;yin · {match.competition}</div>
      <div className="last__teams">
        <span className={`last__team${match.home === MU ? " mu" : ""}`}>
          <TeamBadge badge={match.homeBadge} team={match.home} size={34} />
          {match.home}
        </span>
        <b className="last__score">
          <span>{match.homeScore}</span> : <span>{match.awayScore}</span>
        </b>
        <span className={`last__team${match.away === MU ? " mu" : ""}`}>
          <TeamBadge badge={match.awayBadge} team={match.away} size={34} />
          {match.away}
        </span>
      </div>
      <div className="last__foot">
        <span className={`pill ${o.cls}`}>{o.label}</span>
        <span>
          {local.getUTCDate()}-{MONTHS[local.getUTCMonth()]}
        </span>
        {match.fixtureId && (
          <span className="last__more">
            Tafsilotlar
            <ChevronRight size={14} aria-hidden="true" />
          </span>
        )}
      </div>
    </>
  );

  return match.fixtureId ? (
    <Link href={`/matches/${match.fixtureId}`} className="last__card last__card--link reveal">
      {body}
    </Link>
  ) : (
    <div className="last__card reveal">{body}</div>
  );
}

/** Jadvaldan United atrofidagi `size` qator (chetda bo'lsa oyna suriladi). */
function aroundUnited(rows: Standing[], size: number): Standing[] {
  const mu = Math.max(0, rows.findIndex((r) => r.isUnited));
  const start = Math.max(0, Math.min(mu - Math.floor(size / 2), rows.length - size));
  return rows.slice(start, start + size);
}

interface Props {
  last: LastMatchInfo | null;
  fixtures: Fixture[];
  standings: Standing[];
}

/** Oxirgi natija, yaqin o'yinlar va qisqa turnir jadvali. */
export default function MatchCenter({ last, fixtures, standings }: Props) {
  return (
    <section className="section section--alt" aria-label="O'yinlar va jadval">
      <div className="container match-center">
        <div className="match-center__col" id="matches">
          {last && <LastMatch match={last} />}

          <div className="panel reveal">
            <h2 className="panel__title">Yaqin o&apos;yinlar</h2>
            <ul className="mini-fixtures">
              {fixtures.map((m) => {
                const isHome = m.home === MU;
                const rival = isHome ? m.away : m.home;
                return (
                  <li key={m.id}>
                    <TeamBadge badge={isHome ? m.awayBadge : m.homeBadge} team={rival} size={30} />
                    <div>
                      <b>{rival}</b>
                      <small>
                        {m.comp} · {isHome ? "uyda" : "mehmonda"}
                      </small>
                    </div>
                    <span>
                      <b>{m.date}</b>
                      <small>{m.time}</small>
                    </span>
                  </li>
                );
              })}
            </ul>
            <Link href="/matches" className="panel__more">
              Barcha o&apos;yinlar <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="panel reveal" id="table">
          <h2 className="panel__title">Premer-liga jadvali</h2>
          <table className="mini-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Jamoa</th>
                <th title="O'yinlar">O</th>
                <th title="To'plar farqi">F</th>
                <th title="Ochko">O&apos;</th>
              </tr>
            </thead>
            <tbody>
              {aroundUnited(standings, 5).map((r) => (
                <tr key={r.team} className={r.isUnited ? "is-mu" : undefined}>
                  <td>{r.pos}</td>
                  <td>
                    <span>
                      <TeamBadge badge={r.badge} team={r.team} size={24} />
                      {r.team}
                    </span>
                  </td>
                  <td>{r.played}</td>
                  <td>{r.gd}</td>
                  <td>{r.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Link href="/standings" className="panel__more">
            To&apos;liq jadval <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
