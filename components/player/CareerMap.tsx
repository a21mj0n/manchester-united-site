"use client";

import { useState } from "react";

import TeamBadge from "@/components/TeamBadge";
import type { CareerClub } from "@/lib/career";
import { sortedZones, ZONES } from "@/lib/football/zones";
import PositionPitch from "./PositionPitch";

interface Props {
  clubs: CareerClub[];
  isGK: boolean;
}

/** Klublar ro'yxati va tanlangan klubdagi o'rinlar maydonda. */
export default function CareerMap({ clubs, isGK }: Props) {
  const [selected, setSelected] = useState(clubs[0].teamId);
  const club = clubs.find((c) => c.teamId === selected) ?? clubs[0];
  const zones = sortedZones(club.zones);
  const starts = zones.reduce((sum, z) => sum + z.count, 0);

  return (
    <div className="career">
      <div className="career__pitch">
        <PositionPitch zones={club.zones} />
      </div>

      <div className="career__clubs" role="group" aria-label="Klubni tanlang">
        {clubs.map((c) => (
          <button
            key={c.teamId}
            type="button"
            className="career-club"
            aria-pressed={c.teamId === club.teamId}
            onClick={() => setSelected(c.teamId)}
          >
            <TeamBadge badge={c.logo} team={c.name} size={34} />
            <span className="career-club__name">
              <b>{c.name}</b>
              <small>{[c.period, c.move].filter(Boolean).join(" · ")}</small>
            </span>
            <span className="career-club__nums">
              <span>
                <b>{c.appearances}</b> o&apos;yin
              </span>
              {!isGK && (
                <span>
                  <b>{c.goals}</b> gol
                </span>
              )}
            </span>
          </button>
        ))}
      </div>

      <div className="career__zones" aria-live="polite">
        <p>
          <b>{club.name}</b>{" "}
          {starts === 0
            ? "— bu klubdagi o'rni haqida ma'lumot yo'q"
            : club.detail === "since2022"
              ? `— 2022-yildan beri asosiy tarkibda ${starts} o'yin bo'yicha`
              : `— asosiy tarkibda ${starts} o'yin bo'yicha`}
        </p>
        {starts > 0 && (
          <ul>
            {zones.slice(0, 4).map((z) => (
              <li key={z.zone}>
                <span>{ZONES[z.zone].label}</span>
                <b>{z.count}</b>
              </li>
            ))}
          </ul>
        )}
        {club.detail === "lines" && (
          <p className="career__hint">2022-yilgacha qaysi qanotda o&apos;ynagani ma&apos;lum emas.</p>
        )}
      </div>
    </div>
  );
}
