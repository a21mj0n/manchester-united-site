/**
 * O'yin tafsilotlari va o'yinchi statistikasi arxivi.
 *
 * API-Football pullik manba: obuna tugasa (yoki bepul tarifga tushsa)
 * joriy mavsum ma'lumoti kelmay qoladi. Shuning uchun olingan ma'lumot
 * bazaga yoziladi va manba javob bermaganda shu yerdan ko'rsatiladi.
 *
 * Sahifalar API'ni bevosita emas, shu fayldagi getMatchDetails va
 * getPlayerProfile orqali o'qiydi.
 */

import { currentApiSeason } from "@/config/football";
import type { MatchDetails, MatchItem, PlayerProfile } from "@/types/football";
import { MU } from "./data";
import { hasFootballKey } from "./football/client";
import { fetchMatchDetails, fetchSeasonFixtures } from "./football/fixtures";
import { fetchLatestPlayerProfile, fetchPlayerProfile } from "./football/players";
import { apiFixtureId } from "./match-id";
import { localPhoto } from "./photos";
import { prisma } from "./prisma";

const HOUR_MS = 60 * 60 * 1000;

/**
 * O'yindan shuncha vaqt o'tib saqlangan yozuv yakuniy hisoblanadi:
 * manba birinchi soatlarda statistikani hali tuzatib turadi.
 */
const SETTLED_MS = 12 * HOUR_MS;

/** Ikki manbadagi bitta o'yinning vaqti shundan ko'p farq qilmaydi */
const SAME_MATCH_MS = 3 * HOUR_MS;

/** O'yinchi statistikasi shundan tez-tez qayta yozilmaydi */
const PROFILE_REFRESH_MS = 6 * HOUR_MS;

/* =============== O'yinlar =============== */

function isSettled(row: { kickoff: Date; savedAt: Date }): boolean {
  return row.savedAt.getTime() - row.kickoff.getTime() >= SETTLED_MS;
}

/**
 * Yiqilgan so'rovli yoki begona o'yin saqlanmaydi. Ayrim o'yinlarda (masalan
 * o'rtoqlik) manbada tarkib yoki statistika umuman bo'lmaydi — ular
 * boriga qarab saqlanadi, aks holda har yurishda qayta so'ralaverardi.
 */
function isArchivable({ details: d, complete }: { details: MatchDetails; complete: boolean }): boolean {
  return (
    complete &&
    d.match.phase === "finished" &&
    (d.match.home === MU || d.match.away === MU) &&
    d.events.length + d.lineups.length + d.stats.length > 0
  );
}

async function saveMatch(d: MatchDetails): Promise<void> {
  const values = {
    kickoff: new Date(d.match.utcDate),
    season: d.match.season,
    data: JSON.stringify(d),
  };
  await prisma.matchArchive.upsert({
    where: { fixtureId: d.match.id },
    create: { fixtureId: d.match.id, ...values },
    update: values,
  });
}

/** O'yin tafsilotlari: yakuniy arxiv → API → (API jim bo'lsa) eski arxiv. */
export async function getMatchDetails(fixtureId: number): Promise<MatchDetails | null> {
  const row = await prisma.matchArchive.findUnique({ where: { fixtureId } });
  if (row && isSettled(row)) return JSON.parse(row.data) as MatchDetails;

  const fresh = await fetchMatchDetails(fixtureId);
  if (fresh && isArchivable(fresh)) {
    await saveMatch(fresh.details);
    return fresh.details;
  }
  // Arxivda to'liq nusxa bor, yangi javob esa yo'q yoki chala
  if (row) return JSON.parse(row.data) as MatchDetails;
  return fresh?.details ?? null;
}

/** Arxivdagi mavsum o'yinlari — manba eski mavsumni bermaganda. */
export async function archivedSeasonMatches(season: number): Promise<MatchItem[]> {
  const rows = await prisma.matchArchive.findMany({
    where: { season },
    orderBy: { kickoff: "asc" },
  });
  return rows.map((r) => (JSON.parse(r.data) as MatchDetails).match);
}

/**
 * Bazadagi o'yin uchun tafsilot sahifasi id'sini topuvchi funksiya.
 *
 * Obuna tugagach o'yinlar boshqa manbadan boshqa id bilan keladi,
 * arxivdagi nusxasi esa boshlanish vaqti bo'yicha topiladi (jamoa bir
 * vaqtda ikki o'yin o'ynamaydi).
 */
export async function detailsIdResolver(): Promise<
  (m: { extId: string; kickoff: Date }) => number | null
> {
  const rows = await prisma.matchArchive.findMany({ select: { fixtureId: true, kickoff: true } });
  const live = hasFootballKey();

  return (m) => {
    const apiId = apiFixtureId(m.extId);
    if (apiId !== null && live) return apiId;
    const hit = rows.find(
      (r) =>
        r.fixtureId === apiId ||
        Math.abs(r.kickoff.getTime() - m.kickoff.getTime()) < SAME_MATCH_MS,
    );
    return hit?.fixtureId ?? null;
  };
}

/* =============== O'yinchilar =============== */

async function saveProfile(p: PlayerProfile): Promise<void> {
  const where = { playerId_season: { playerId: p.id, season: p.season } };
  const [known, row] = await Promise.all([
    prisma.player.findUnique({ where: { apiId: p.id }, select: { id: true } }),
    prisma.playerSeasonArchive.findUnique({ where, select: { savedAt: true } }),
  ]);
  // Manzilga begona id yozilsa arxiv o'sib ketmasin
  if (!known) return;
  if (row && Date.now() - row.savedAt.getTime() < PROFILE_REFRESH_MS) return;

  const data = JSON.stringify(p);
  await prisma.playerSeasonArchive.upsert({
    where,
    create: { playerId: p.id, season: p.season, data },
    update: { data },
  });
}

/**
 * O'yinchi profili: API va arxivdan qaysi biri yangiroq mavsumni bilsa,
 * o'sha. Bepul tarifga tushganda API faqat eski mavsumlarni beradi —
 * unda arxivdagi yangisi ustun turadi.
 */
export async function getPlayerProfile(playerId: number): Promise<PlayerProfile | null> {
  const [fresh, row, player] = await Promise.all([
    fetchLatestPlayerProfile(playerId),
    prisma.playerSeasonArchive.findFirst({ where: { playerId }, orderBy: { season: "desc" } }),
    prisma.player.findUnique({ where: { apiId: playerId }, select: { num: true } }),
  ]);
  if (fresh) await saveProfile(fresh);

  const profile =
    row && (!fresh || row.season > fresh.season) ? (JSON.parse(row.data) as PlayerProfile) : fresh;
  return (
    profile && {
      ...profile,
      // Tarkibdagi raqam ustun: statistikada terma jamoaniki turishi mumkin
      number: player?.num || profile.number,
      age: ageFrom(profile.birthDate) ?? profile.age,
      photo: await localPhoto(profile.photo),
    }
  );
}

/** Manbadagi yosh kechikib yangilanadi, tug'ilgan sanadan hisoblaymiz. */
function ageFrom(birthDate: string | null, now: Date = new Date()): number | null {
  const [year, month, day] = (birthDate ?? "").split("-").map(Number);
  if (!year || !month || !day) return null;
  const hadBirthday =
    now.getUTCMonth() + 1 > month || (now.getUTCMonth() + 1 === month && now.getUTCDate() >= day);
  return now.getUTCFullYear() - year - (hadBirthday ? 0 : 1);
}

/** Statistikasi arxivda bor o'yinchilar (API-Football id'lari). */
export async function archivedPlayerIds(): Promise<Set<number>> {
  const rows = await prisma.playerSeasonArchive.findMany({
    distinct: ["playerId"],
    select: { playerId: true },
  });
  return new Set(rows.map((r) => r.playerId));
}

/* =============== Kunlik to'ldirish =============== */

/** Bir yurishda shuncha o'yin olinadi (har biri 4 so'rov) */
const MATCHES_PER_RUN = 10;

/** API daqiqalik limit qo'yadi — arxiv so'rovlari orasida nafas olamiz */
const pause = () => new Promise((resolve) => setTimeout(resolve, 300));

export interface ArchiveRun {
  matches: number;
  /** Hali arxivlanmagan tugagan o'yinlar */
  pending: number;
  players: number;
}

/**
 * Joriy mavsumning tugagan o'yinlari va asosiy tarkib statistikasini
 * arxivga yozadi. Manba joriy mavsumni bermasa null: bepul tarifning
 * kuniga 100 ta so'rovini behuda sarflamaymiz.
 */
export async function fillArchive(): Promise<ArchiveRun | null> {
  const fixtures = await fetchSeasonFixtures();
  if (!fixtures) return null;

  const rows = await prisma.matchArchive.findMany({
    select: { fixtureId: true, kickoff: true, savedAt: true },
  });
  const settled = new Set(rows.filter(isSettled).map((r) => r.fixtureId));
  // Eng yangi o'yinlar birinchi
  const missing = fixtures.filter((m) => m.phase === "finished" && !settled.has(m.id)).reverse();

  let matches = 0;
  for (const m of missing.slice(0, MATCHES_PER_RUN)) {
    const fresh = await fetchMatchDetails(m.id);
    if (fresh && isArchivable(fresh)) {
      await saveMatch(fresh.details);
      matches++;
    }
    await pause();
  }

  const squad = await prisma.player.findMany({
    where: { apiId: { not: null }, isAcademy: false },
    select: { apiId: true },
  });
  let players = 0;
  for (const p of squad) {
    const profile = await fetchPlayerProfile(p.apiId as number, currentApiSeason());
    if (profile) {
      await saveProfile(profile);
      players++;
    }
    await pause();
  }

  return { matches, pending: missing.length - matches, players };
}
