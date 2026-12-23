import { ExternalLink } from "lucide-react";
import type { NewsItem } from "@/lib/news-defaults";

function tagClass(color: string): string {
  if (color === "red") return "tag tag--red";
  if (color === "gold") return "tag tag--gold";
  return "tag";
}

interface Props {
  item: NewsItem;
  /** big — katta karta, row — rasmi yonida turadigan ixcham karta */
  variant?: "big" | "row";
}

/**
 * Tashqi manbadan olingan xabarda faqat sarlavha va qisqa tavsif
 * ko'rsatiladi — karta bosilganda asl maqolaga o'tiladi. Maqola matni
 * ko'chirilmaydi.
 */
export default function NewsCard({ item: n, variant }: Props) {
  const className = `news${variant ? ` news--${variant}` : ""} reveal`;

  const inner = (
    <>
      {n.imageUrl ? (
        <div
          className="news__img news__img--photo"
          style={{ backgroundImage: `url(${n.imageUrl})` }}
          role="img"
          aria-label={n.title}
        />
      ) : (
        <div className={`news__img news__img--${n.image}`} />
      )}
      <div className="news__body">
        <span className={tagClass(n.tagColor)}>{n.tag}</span>
        <h3>{n.title}</h3>
        <p>{n.excerpt}</p>
        {n.sourceUrl ? (
          <span className="news__source">
            {variant === "row" ? "Asl maqola" : <>{n.sourceName} · asl maqolaga o&apos;tish</>}
            <ExternalLink size={13} aria-hidden="true" />
          </span>
        ) : (
          n.meta && <span className="news__date">{n.meta}</span>
        )}
      </div>
    </>
  );

  return n.sourceUrl ? (
    <a
      className={`${className} news--link`}
      href={n.sourceUrl}
      target="_blank"
      rel="noopener noreferrer nofollow"
    >
      {inner}
    </a>
  ) : (
    <article className={className}>{inner}</article>
  );
}
