import { ArrowLeftRight, CalendarDays, Flag, Ruler, Weight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import CareerMap from "@/components/player/CareerMap";
import FormChart from "@/components/player/FormChart";
import SeasonTable from "@/components/player/SeasonTable";
import SubpageShell from "@/components/SubpageShell";
import {
  competitionLabel,
  currentApiSeason,
  isFriendly,
  MANCHESTER_UNITED_TEAM_ID,
} from "@/config/football";
import { getPlayerProfile } from "@/lib/archive";
import { getPlayerCareer } from "@/lib/career";
import { hasFootballKey } from "@/lib/football/client";
import { aggregateStats } from "@/lib/football/compare";
import type { FormMatch, PlayerCompetitionStats } from "@/types/football";

export const metadata: Metadata = {
  title: "Futbolchi statistikasi — Red Devils Uzbekistan",
};

export const dynamic = "force-dynamic";

const POSITION_UZ: Record<string, string> = {
  Goalkeeper: "Darvozabon",
  Defender: "Himoyachi",
  Midfielder: "Yarim himoyachi",
  Attacker: "Hujumchi",
};

/**
 * Manba bo'y va vaznni goh "183 cm", goh shunchaki "183" ko'rinishida
 * beradi — o'lchov birligi yo'q bo'lsa o'zimiz qo'shamiz.
 */
function withUnit(value: string, unit: string): string {
  return /[a-z]/i.test(value) ? value : `${value} ${unit}`;
}

/** Mavsum statistikasi jamoalar bo'yicha: United birinchi, terma jamoa alohida */
function groupByTeam(competitions: PlayerCompetitionStats[]) {
  const groups = new Map<number | undefined, PlayerCompetitionStats[]>();
  for (const c of competitions) {
    // Klubning o'rtoqlik o'yinlari hisobga kirmaydi, terma jamoaniki qoladi
    if (isFriendly(c.competition) && (!c.teamId || c.teamId === MANCHESTER_UNITED_TEAM_ID)) continue;
    groups.set(c.teamId, [...(groups.get(c.teamId) ?? []), c]);
  }
  return [...groups.entries()]
    .map(([teamId, stats]) => ({
      teamId,
      // Eski arxiv yozuvlarida jamoa ko'rsatilmagan
      team: stats[0].team ?? "Barcha musobaqalar",
      stats,
    }))
    .sort(
      (x, y) =>
        Number(y.teamId === MANCHESTER_UNITED_TEAM_ID) -
        Number(x.teamId === MANCHESTER_UNITED_TEAM_ID),
    );
}

/**
 * Manbaning musobaqa bo'yicha o'rtacha reytingi ba'zan noto'g'ri keladi
 * (o'yinlarida 6.0-6.9 olgan o'yinchiga 4.89), shuning uchun o'yinlar ma'lum
 * bo'lsa o'rtachani ulardan hisoblaymiz.
 */
function withMatchRatings(stats: PlayerCompetitionStats[], form: FormMatch[]) {
  return stats.map((s) => {
    const rated = form.filter((m) => m.competition === competitionLabel(s.competition));
    if (s.teamId !== MANCHESTER_UNITED_TEAM_ID || rated.length === 0) return s;
    const average = rated.reduce((sum, m) => sum + m.rating, 0) / rated.length;
    return { ...s, rating: average.toFixed(2) };
  });
}

function KeyNumber({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export default async function PlayerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const playerId = Number(id);
  const [profile, career] =
    Number.isInteger(playerId) && playerId > 0
      ? await Promise.all([getPlayerProfile(playerId), getPlayerCareer(playerId)])
      : [null, null];

  if (!profile) {
    return (
      <SubpageShell title="Futbolchi statistikasi" backHref="/squad">
        <div className="empty-state">
          <p>
            {hasFootballKey()
              ? "Futbolchi ma'lumotini yuklab bo'lmadi. Birozdan so'ng qayta urinib ko'ring."
              : "Statistika manbasi hozircha ulanmagan."}
          </p>
          <div className="empty-state__actions">
            <Link className="chip" href="/squad">
              Tarkibga qaytish
            </Link>
          </div>
        </div>
      </SubpageShell>
    );
  }

  const isGK = profile.position === "Goalkeeper";
  // Joriy mavsum manbada yopiq bo'lsa eskiroq mavsum ko'rsatiladi
  const isOlderSeason = profile.season !== currentApiSeason();
  const seasonLabel = `${profile.season}/${String(profile.season + 1).slice(2)}`;
  const teams = groupByTeam(
    isOlderSeason ? profile.competitions : withMatchRatings(profile.competitions, career?.form ?? []),
  );
  const totals = teams.length > 0 ? aggregateStats(teams[0].stats) : null;

  return (
    <SubpageShell
      title={profile.name}
      sub={career ? `Karyerasi va ${seasonLabel} mavsumi` : `${seasonLabel} mavsumi statistikasi`}
      backHref="/squad"
    >
      <div className="player-hero">
        {profile.photo ? (
          <img src={profile.photo} alt="" width={96} height={96} className="player-hero__photo" />
        ) : (
          <div className="player__shirt">{profile.number ?? "—"}</div>
        )}
        <div className="player-hero__info">
          <p className="player-hero__pos">
            {profile.number !== null && <b>#{profile.number}</b>}
            {profile.position && (POSITION_UZ[profile.position] ?? profile.position)}
          </p>
          <div className="player-hero__meta">
            {profile.nationality && (
              <span>
                <Flag size={14} aria-hidden="true" /> {profile.nationality}
              </span>
            )}
            {profile.age !== null && (
              <span>
                <CalendarDays size={14} aria-hidden="true" /> {profile.age} yosh
              </span>
            )}
            {profile.height && (
              <span>
                <Ruler size={14} aria-hidden="true" /> {withUnit(profile.height, "sm")}
              </span>
            )}
            {profile.weight && (
              <span>
                <Weight size={14} aria-hidden="true" /> {withUnit(profile.weight, "kg")}
              </span>
            )}
          </div>
          <p style={{ marginTop: 12 }}>
            <Link className="chip" href={`/compare?p1=${profile.id}`}>
              <ArrowLeftRight size={14} aria-hidden="true" /> Boshqa futbolchi bilan taqqoslash
            </Link>
          </p>
        </div>
        {totals && (
          <dl className="player-hero__nums" aria-label={`${teams[0].team}, ${seasonLabel} mavsumi`}>
            <KeyNumber label="o'yin" value={totals.appearances} />
            {isGK ? (
              <>
                <KeyNumber label="seyv" value={totals.saves} />
                <KeyNumber label="o'tkazgan gol" value={totals.conceded} />
              </>
            ) : (
              <>
                <KeyNumber label="gol" value={totals.goals} />
                <KeyNumber label="golli uzatma" value={totals.assists} />
              </>
            )}
            {totals.rating !== null && (
              <KeyNumber label="reyting" value={totals.rating.toFixed(2)} />
            )}
          </dl>
        )}
      </div>

      {isOlderSeason && (
        <p className="note">
          Joriy mavsum statistikasi manbada hali ochiq emas — oxirgi mavjud
          mavsum ko&apos;rsatilmoqda.
        </p>
      )}

      {career && career.clubs.length > 0 && (
        <section className="detail-block">
          <h2>Klublari va o&apos;rinlari</h2>
          <CareerMap clubs={career.clubs} isGK={isGK} />
        </section>
      )}

      {career && career.form.length > 0 && (
        <section className="detail-block">
          <h2>So&apos;nggi o&apos;yinlari</h2>
          <FormChart form={career.form} />
        </section>
      )}

      {teams.length === 0 ? (
        <p className="note">Bu mavsumda o&apos;ynalgan o&apos;yinlar bo&apos;yicha ma&apos;lumot hali yo&apos;q.</p>
      ) : (
        teams.map((t, i) => (
          <SeasonTable
            key={t.teamId ?? "all"}
            title={`${t.team} · ${seasonLabel}`}
            stats={t.stats}
            position={profile.position}
            collapsed={i > 0}
          />
        ))
      )}
    </SubpageShell>
  );
}
