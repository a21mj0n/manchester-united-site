"use client";

import { MapPin, Tv } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { MU } from "@/lib/data";
import { getNextKickoff } from "@/lib/schedule";

const MONTHS = ["yanvar","fevral","mart","aprel","may","iyun","iyul","avgust","sentabr","oktabr","noyabr","dekabr"];
const TASHKENT_OFFSET_MS = 5 * 60 * 60 * 1000;
const pad = (n: number) => String(n).padStart(2, "0");

export interface NextMatchProps {
  /** ISO sana — server komponentidan keladi */
  kickoff: string;
  /** Bazadan kelgan haqiqiy o'yin (bo'lmasa taxminiy sana ishlatiladi) */
  match?: {
    home: string;
    away: string;
    competition: string;
    venue: string | null;
    homeBadge: string | null;
    awayBadge: string | null;
  };
}

function initials(team: string): string {
  const words = team.split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0] + (words[2]?.[0] ?? "")).toUpperCase();
  return team.slice(0, 3).toUpperCase();
}

function Team({ name, badge }: { name: string; badge?: string | null }) {
  return (
    <div className="team">
      {badge ? (
        <img className="team__badge" src={badge} alt="" width={74} height={74} />
      ) : (
        <div className={`team__logo${name === MU ? " team__logo--mu" : ""}`}>{initials(name)}</div>
      )}
      <span>{name}</span>
    </div>
  );
}

/** Hero ichidagi «keyingi o'yin» kartasi va taymer. */
export default function NextMatch({ kickoff, match }: NextMatchProps) {
  // Serverdan kelgan sana boshlang'ich qiymat (SSR/SEO uchun). Haqiqiy
  // o'yin noma'lum bo'lsa taxminiy sana klientda qayta hisoblanadi.
  const [target, setTarget] = useState(() => new Date(kickoff));
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    setTarget(match ? new Date(kickoff) : getNextKickoff());
  }, [match, kickoff]);

  useEffect(() => {
    const tick = () => setLeft(Math.max(0, target.getTime() - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);

  // Server va klientda bir xil chiqishi uchun birinchi renderda "00"
  const s = left === null ? 0 : Math.floor(left / 1000);
  const cells = [
    { v: Math.floor(s / 86400), label: "kun" },
    { v: Math.floor(s / 3600) % 24, label: "soat" },
    { v: Math.floor(s / 60) % 60, label: "daqiqa" },
    { v: s % 60, label: "soniya" },
  ];

  // Server va foydalanuvchi qaysi zonada bo'lmasin, Toshkent vaqti chiqadi
  const local = new Date(target.getTime() + TASHKENT_OFFSET_MS);
  const home = match?.home ?? MU;

  return (
    <div className="next__card" id="next">
      <div className="next__label">Keyingi o&apos;yin · {match?.competition ?? "Premer-liga"}</div>

      <div className="next__teams">
        <Team name={home} badge={match?.homeBadge} />
        <div className="next__vs">
          <span>VS</span>
          <small>
            {local.getUTCDate()}-{MONTHS[local.getUTCMonth()]}
            <br />
            {pad(local.getUTCHours())}:{pad(local.getUTCMinutes())}
          </small>
        </div>
        <Team name={match?.away ?? "Arsenal"} badge={match?.awayBadge} />
      </div>

      <div className="countdown">
        {cells.map((c) => (
          <div key={c.label}>
            {/* key — raqam almashganda animatsiya qaytadan o'ynaydi */}
            <b key={c.v}>{pad(c.v)}</b>
            <span>{c.label}</span>
          </div>
        ))}
      </div>

      <p className="next__note">
        <MapPin size={15} aria-hidden="true" />
        {match?.venue || (home === MU ? "Old Trafford" : "Mehmonda")} · Toshkent vaqti bilan
      </p>

      <Link href="/tomosha" className="next__watch">
        <Tv size={16} aria-hidden="true" />
        Qayerda ko&apos;rish mumkin
      </Link>
    </div>
  );
}
