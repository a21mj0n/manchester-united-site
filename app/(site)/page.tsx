import Hero from "@/components/Hero";
import HeritageBanner from "@/components/home/HeritageBanner";
import JoinSupport from "@/components/home/JoinSupport";
import MatchCenter from "@/components/home/MatchCenter";
import NewsPreview from "@/components/home/NewsPreview";
import SquadStrip from "@/components/home/SquadStrip";
import StadiumBanner from "@/components/home/StadiumBanner";
import LiveBanner from "@/components/LiveBanner";
import PageTransition from "@/components/PageTransition";
import ShopTeaser from "@/components/ShopTeaser";
import { getNewsPage } from "@/lib/news";
import {
  getFixtures,
  getLastMatch,
  getLegends,
  getNextMatch,
  getSquad,
  getStandings,
  getTimeline,
} from "@/lib/queries";
import { getNextKickoff } from "@/lib/schedule";

/**
 * Sahifa har so'rovda qayta chiziladi.
 *
 * Statik keshlashda HTML build paytida yaratiladi, CI da esa baza
 * yo'q — natijada deploy'dan keyin bir muddat standart yangiliklar
 * ko'rinib qolardi. SQLite o'qish tez, shuning uchun dinamik qilamiz.
 * Tashqi API javoblari baribir bir soat keshlanadi (lib/sportsdb.ts).
 */
export const dynamic = "force-dynamic";

/** Bosh sahifa — har bo'limdan qisqa ko'rinish, to'lig'i alohida sahifada. */
export default async function HomePage() {
  const [squad, fixtures, standings, timeline, legends, news, next, last] = await Promise.all([
    getSquad(),
    getFixtures(),
    getStandings(),
    getTimeline(),
    getLegends(),
    getNewsPage(1, 4),
    getNextMatch(),
    getLastMatch(),
  ]);

  return (
    <PageTransition>
      <main>
        <Hero
          next={{
            kickoff: (next?.kickoff ?? getNextKickoff()).toISOString(),
            match: next
              ? {
                  home: next.home,
                  away: next.away,
                  competition: next.competition,
                  venue: next.venue,
                  homeBadge: next.homeBadge,
                  awayBadge: next.awayBadge,
                }
              : undefined,
          }}
        />
        <LiveBanner />
        <MatchCenter last={last} fixtures={fixtures.slice(0, 3)} standings={standings.rows} />
        <NewsPreview items={news.items} />
        <SquadStrip players={squad} />
        <StadiumBanner />
        <HeritageBanner timeline={timeline} legends={legends} />
        <ShopTeaser />
        <JoinSupport />
      </main>
    </PageTransition>
  );
}
