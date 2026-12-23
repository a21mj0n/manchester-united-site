import type { Metadata } from "next";
import Link from "next/link";

import NewsCard from "@/components/NewsCard";
import SubpageShell from "@/components/SubpageShell";
import { getNewsPage } from "@/lib/news";

export const metadata: Metadata = {
  title: "Yangiliklar — Red Devils Uzbekistan",
  description: "Manchester United hayotidan so'nggi xabarlar va fan-klub e'lonlari.",
};

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const requested = Number((await searchParams).page);
  const { items, page, pages } = await getNewsPage(
    Number.isInteger(requested) ? requested : 1,
    PAGE_SIZE,
  );
  const href = (p: number) => (p === 1 ? "/news" : `/news?page=${p}`);

  return (
    <SubpageShell
      title="Yangiliklar"
      sub="Klub hayotidan so'nggi xabarlar va fan-klub e'lonlari"
    >
      <div className="news-grid">
        {items.map((n, i) => (
          <NewsCard
            key={`${n.title}-${i}`}
            item={n}
            variant={n.featured && items.length >= 3 ? "big" : undefined}
          />
        ))}
      </div>

      {items.some((n) => n.sourceUrl) && (
        <p className="news__note">
          Tashqi manbadan olingan xabarlarda sarlavha va havola ko&apos;rsatiladi —
          maqolaning o&apos;zi asl saytda o&apos;qiladi.
        </p>
      )}

      {pages > 1 && (
        <nav className="pager" aria-label="Yangiliklar sahifalari">
          {page > 1 && (
            <Link className="chip" href={href(page - 1)}>
              ← Yangiroq
            </Link>
          )}
          <span>
            {page} / {pages}
          </span>
          {page < pages && (
            <Link className="chip" href={href(page + 1)}>
              Eskiroq →
            </Link>
          )}
        </nav>
      )}
    </SubpageShell>
  );
}
