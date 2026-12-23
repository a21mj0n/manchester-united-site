"use client";

import { ChevronDown, ChevronUp, GraduationCap } from "lucide-react";
import { useState } from "react";

import PlayerCard from "./PlayerCard";
import type { Player, Position } from "@/lib/types";

const FILTERS: { key: Position | "all"; label: string }[] = [
  { key: "all", label: "Barchasi" },
  { key: "GK", label: "Darvozabon" },
  { key: "DF", label: "Himoyachi" },
  { key: "MF", label: "Yarim himoyachi" },
  { key: "FW", label: "Hujumchi" },
];

export default function Squad({ players }: { players: Player[] }) {
  const [pos, setPos] = useState<Position | "all">("all");
  const [showAcademy, setShowAcademy] = useState(false);

  const byPosition = pos === "all" ? players : players.filter((p) => p.pos === pos);
  const first = byPosition.filter((p) => !p.isAcademy);
  const academy = byPosition.filter((p) => p.isAcademy);

  return (
    <div>
      <div className="filters">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            className={`chip${pos === f.key ? " is-active" : ""}`}
            onClick={() => setPos(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="squad-grid">
        {first.map((p, i) => (
          <PlayerCard key={p.id} player={p} index={i} />
        ))}
      </div>

      {first.length === 0 && (
        <p className="admin__empty">Bu pozitsiyada asosiy tarkibda o&apos;yinchi yo&apos;q.</p>
      )}

      {academy.length > 0 && (
        <div className="squad-academy">
          <button
            className="squad-academy__toggle"
            onClick={() => setShowAcademy((v) => !v)}
            aria-expanded={showAcademy}
          >
            <span>
              <GraduationCap size={18} aria-hidden="true" />
              Akademiya va zaxira
              <b>{academy.length}</b>
            </span>
            <span className="squad-academy__arrow">
              {showAcademy ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </span>
          </button>

          {showAcademy && (
            <>
              <p className="squad-academy__note">
                18 yoshgacha bo&apos;lgan hamda asosiy tarkib o&apos;yinchisi bilan bir xil
                raqam ostidagi futbolchilar. Manba rasmiy ajratma bermaydi —
                ro&apos;yxat shu ikki belgi asosida tuzilgan, shuning uchun
                ayrim nomlar noto&apos;g&apos;ri guruhda bo&apos;lishi mumkin.
              </p>
              <div className="squad-grid">
                {academy.map((p, i) => (
                  <PlayerCard key={p.id} player={p} index={i} />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
