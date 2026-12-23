import PlayerCard from "@/components/PlayerCard";
import type { Player, Position } from "@/lib/types";
import SectionHead from "./SectionHead";

/** Har pozitsiyadan nechta o'yinchi ko'rsatiladi — jami oltita */
const PICK: Record<Position, number> = { GK: 1, DF: 1, MF: 2, FW: 2 };

/**
 * Har pozitsiyadan eng kichik raqamli asosiy tarkib o'yinchilari.
 * Raqami noma'lumlar (0) oxirida turadi, lekin tashlab yuborilmaydi:
 * manba raqam bermagan paytda blok bo'sh qolmasin.
 */
function pickPlayers(players: Player[]): Player[] {
  const first = players
    .filter((p) => !p.isAcademy)
    .sort((a, b) => (a.num || Infinity) - (b.num || Infinity) || 0);
  return (Object.keys(PICK) as Position[]).flatMap((pos) =>
    first.filter((p) => p.pos === pos).slice(0, PICK[pos]),
  );
}

export default function SquadStrip({ players }: { players: Player[] }) {
  return (
    <section className="section section--alt" id="squad">
      <div className="container">
        <SectionHead title="Jamoa tarkibi" href="/squad" more="To'liq tarkib" />
        <div className="squad-strip reveal">
          {pickPlayers(players).map((p, i) => (
            <PlayerCard key={p.id} player={p} index={i * 2} />
          ))}
        </div>
      </div>
    </section>
  );
}
