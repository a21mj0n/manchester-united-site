import { Globe } from "lucide-react";
import Link from "next/link";

import type { Player } from "@/lib/types";

/** O'yinchi kartasi. Statistikasi bor bo'lsa o'yinchi sahifasiga olib boradi. */
export default function PlayerCard({ player, index = 0 }: { player: Player; index?: number }) {
  const style = { animationDelay: `${index * 40}ms` };

  const body = (
    <>
      <span className="player__num">{player.num || "—"}</span>

      {player.photo ? (
        /* Rasm optimizatsiyasi serverni yuklamasligi uchun oddiy img */
        <img
          className="player__photo"
          src={player.photo}
          alt=""
          width={72}
          height={72}
          loading="lazy"
        />
      ) : (
        <div className="player__shirt">{player.num || "—"}</div>
      )}

      <h3 className="player__name">{player.name}</h3>
      <p className="player__pos">{player.posName}</p>
      {player.country && (
        <p className="player__country">
          <Globe size={13} aria-hidden="true" />
          {player.country}
        </p>
      )}
      {player.age !== undefined && <p className="player__country">{player.age} yosh</p>}
    </>
  );

  return player.hasStats ? (
    <Link href={`/squad/${player.apiId}`} className="player player--link" style={style}>
      {body}
    </Link>
  ) : (
    <article className="player" style={style}>
      {body}
    </article>
  );
}
