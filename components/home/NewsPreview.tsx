import NewsCard from "@/components/NewsCard";
import type { NewsItem } from "@/lib/news-defaults";
import SectionHead from "./SectionHead";

/** Bitta katta va uchta ixcham yangilik. */
export default function NewsPreview({ items }: { items: NewsItem[] }) {
  return (
    <section className="section" id="news">
      <div className="container">
        <SectionHead title="Yangiliklar" href="/news" more="Barcha yangiliklar" />
        <div className="news-home">
          {items.map((n, i) => (
            <NewsCard key={`${n.title}-${i}`} item={n} variant={i === 0 ? "big" : "row"} />
          ))}
        </div>
      </div>
    </section>
  );
}
