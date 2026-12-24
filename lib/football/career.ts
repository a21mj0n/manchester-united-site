/**
 * Futbolchining karyerasi: klublar, transferlar va maydondagi o'rinlar.
 *
 * Bitta o'yinchi uchun 20-40 so'rov ketadi, shuning uchun sahifa ochilganda
 * emas, fonda yig'iladi va bazaga saqlanadi (lib/career.ts).
 */

import { competitionLabel, currentApiSeason, isFriendly, MANCHESTER_UNITED_TEAM_ID } from "@/config/football";
import type {
  ApiFixture,
  ApiFixtureFull,
  ApiPlayerProfile,
  ApiTeamInfo,
  ApiTransfers,
  CareerMove,
  CareerSeason,
  FormMatch,
  PlayerCareer,
} from "@/types/football";
import { apiGet, apiGetBackground } from "./client";
import { phaseOf } from "./fixtures";
import { starterZone, type ZoneCounts } from "./zones";

/** API `ids` parametrida bir so'rovga ruxsat berilgan o'yinlar soni */
const FIXTURES_PER_CALL = 20;
const TEAM_INFO_TTL = 30 * 24 * 60 * 60;

/** Yoshlar va zaxira jamoalari klublar ro'yxatiga kirmaydi */
const YOUTH_TEAM = /^Jong |\bU-?\d{2}\b|\b(II|B)$/;

/**
 * Manba ba'zan mavsumning to'liq hisobini ikki musobaqaga bir xil yozadi
 * (Lammens 2024: liga ham, kubok ham 37 o'yin va 3330 daqiqa). Shuncha
 * daqiqadan ko'p bo'lgan aynan bir xil qatorlar bitta hisoblanadi.
 */
const DUPLICATE_MIN_MINUTES = 450;

/** So'rov yiqildi — o'yinchi chala saqlanmaydi, keyingi yurishda qayta olinadi */
class CareerFetchError extends Error {}

function must<T>(rows: T[] | null, what: string): T[] {
  if (!rows) throw new CareerFetchError(what);
  return rows;
}

/* =============== Jamoa mavsumi =============== */

/**
 * Jamoaning mavsum o'yinlarini tarkiblari bilan beradi. Tarkibdagilarning
 * ko'pi bir jamoada o'ynagan, shuning uchun natija bir yurish davomida
 * xotirada turadi: United mavsumi 30 marta emas, bir marta so'raladi.
 */
export type TeamSeasonLoader = (teamId: number, season: number) => Promise<ApiFixtureFull[]>;

export function teamSeasonLoader(): TeamSeasonLoader {
  const loaded = new Map<string, Promise<ApiFixtureFull[]>>();

  return (teamId, season) => {
    const key = `${teamId}:${season}`;
    const known = loaded.get(key);
    if (known) return known;

    const started = loadTeamSeason(teamId, season).catch((error) => {
      loaded.delete(key);
      throw error;
    });
    loaded.set(key, started);
    return started;
  };
}

async function loadTeamSeason(teamId: number, season: number): Promise<ApiFixtureFull[]> {
  const list = must(
    await apiGetBackground<ApiFixture>("fixtures", { team: teamId, season }),
    `fixtures ${teamId}/${season}`,
  );
  const ids = list
    .filter((f) => phaseOf(f.fixture.status.short) === "finished" && !isFriendly(f.league.name))
    .sort((a, b) => a.fixture.timestamp - b.fixture.timestamp)
    .map((f) => f.fixture.id);

  const full: ApiFixtureFull[] = [];
  for (let i = 0; i < ids.length; i += FIXTURES_PER_CALL) {
    const rows = must(
      await apiGetBackground<ApiFixtureFull>("fixtures", {
        ids: ids.slice(i, i + FIXTURES_PER_CALL).join("-"),
      }),
      `fixtures ids ${teamId}/${season}`,
    );
    // Faqat kerakli maydonlar qoladi — xotirada yuzlab o'yin turadi
    for (const { fixture, league, teams, goals, score, events, lineups, players } of rows) {
      full.push({
        fixture,
        league,
        teams,
        goals,
        score,
        events: events?.filter((e) => e.type === "Goal" || e.type === "subst"),
        lineups: lineups?.filter((l) => l.team.id === teamId),
        players: players?.filter((p) => p.team.id === teamId),
      });
    }
  }
  return full.sort((a, b) => a.fixture.timestamp - b.fixture.timestamp);
}

interface SeasonRecord {
  zones: ZoneCounts;
  /** Tarkibi ma'lum o'yinlar */
  covered: number;
  /** Shulardan o'yinchi asosiy tarkibda yoki zaxirada bo'lganlari */
  listed: number;
  /** Hamma o'yinning tarkibi va voqealari bor — quyidagi sonlar to'liq */
  complete: boolean;
  appearances: number;
  goals: number;
  assists: number;
}

/** O'yinchining jamoadagi mavsumi, o'yinlarning o'zidan sanab chiqilgan */
function readSeason(playerId: number, teamId: number, matches: ApiFixtureFull[]): SeasonRecord {
  const record: SeasonRecord = {
    zones: {},
    covered: 0,
    listed: 0,
    complete: matches.length > 0,
    appearances: 0,
    goals: 0,
    assists: 0,
  };

  for (const match of matches) {
    const lineup = match.lineups?.[0];
    const eleven = lineup?.startXI ?? [];
    const events = match.events ?? [];
    if (!lineup || eleven.length === 0) {
      record.complete = false;
      continue;
    }
    if (events.length === 0) record.complete = false;
    record.covered++;

    const starter = eleven.find((p) => p.player.id === playerId);
    if (!starter && !lineup.substitutes?.some((p) => p.player.id === playerId)) continue;
    record.listed++;

    // Almashtirishda manba kirgan va chiqqan o'yinchini goh u, goh bu maydonga
    // yozadi; zaxiradagi o'yinchi uchun ikkalasi ham "maydonga tushdi" degani
    const cameOn = events.some(
      (e) => e.type === "subst" && (e.player.id === playerId || e.assist.id === playerId),
    );
    if (starter || cameOn) record.appearances++;

    for (const e of events) {
      if (e.type !== "Goal" || e.team.id !== teamId) continue;
      if (/own goal|missed/i.test(e.detail) || /shootout/i.test(e.comments ?? "")) continue;
      if (e.player.id === playerId) record.goals++;
      if (e.assist.id === playerId) record.assists++;
    }

    if (!starter) continue;
    const zone = starterZone(
      starter.player,
      eleven.map((p) => p.player.grid),
      match.fixture.date,
    );
    if (zone) record.zones[zone] = (record.zones[zone] ?? 0) + 1;
  }
  return record;
}

/** O'yinchining shu mavsumda United safida o'ynagan (baholangan) o'yinlari */
function readForm(playerId: number, matches: ApiFixtureFull[]): FormMatch[] {
  const form: FormMatch[] = [];
  for (const m of matches) {
    const stats = m.players?.[0]?.players.find((p) => p.player.id === playerId)?.statistics[0];
    const rating = Number(stats?.games.rating);
    if (!stats?.games.minutes || !rating) continue;

    const isHome = m.teams.home.id === MANCHESTER_UNITED_TEAM_ID;
    const [own, other] = isHome ? [m.goals.home, m.goals.away] : [m.goals.away, m.goals.home];
    form.push({
      fixtureId: m.fixture.id,
      date: m.fixture.date,
      opponent: (isHome ? m.teams.away : m.teams.home).name,
      isHome,
      score: `${own ?? 0}-${other ?? 0}`,
      competition: competitionLabel(m.league.name),
      minutes: stats.games.minutes,
      rating,
      goals: stats.goals.total ?? 0,
      assists: stats.goals.assists ?? 0,
    });
  }
  return form;
}

/* =============== O'yinchi =============== */

interface TeamTotals {
  team: string;
  logo: string | null;
  appearances: number;
  goals: number;
  assists: number;
}

function totalsByTeam(profile: ApiPlayerProfile | undefined): Map<number, TeamTotals> {
  const teams = new Map<number, TeamTotals>();
  const seen = new Set<string>();
  for (const s of profile?.statistics ?? []) {
    if (!s.team.id || !s.team.name || isFriendly(s.league.name)) continue;
    if ((s.games.minutes ?? 0) >= DUPLICATE_MIN_MINUTES) {
      const key = [s.team.id, s.games.appearences, s.games.minutes, s.goals.total].join(":");
      if (seen.has(key)) continue;
      seen.add(key);
    }
    const row = teams.get(s.team.id) ?? {
      team: s.team.name,
      logo: s.team.logo ?? null,
      appearances: 0,
      goals: 0,
      assists: 0,
    };
    row.appearances += s.games.appearences ?? 0;
    row.goals += s.goals.total ?? 0;
    row.assists += s.goals.assists ?? 0;
    teams.set(s.team.id, row);
  }
  return teams;
}

/** Terma jamoa emasligi: transferlarda uchramagan jamoa uchun alohida so'raladi */
async function isClub(teamId: number): Promise<boolean> {
  const rows = must(await apiGet<ApiTeamInfo>("teams", { id: teamId }, TEAM_INFO_TTL), `teams ${teamId}`);
  return rows[0]?.team.national === false;
}

/**
 * Karyerani yig'adi. `known` berilsa undagi yakunlangan mavsumlar qayta
 * so'ralmaydi. Biror so'rov yiqilsa xato tashlaydi.
 */
export async function fetchPlayerCareer(
  playerId: number,
  load: TeamSeasonLoader,
  known: PlayerCareer | null,
): Promise<PlayerCareer> {
  const current = currentApiSeason();

  const allSeasons = must(
    await apiGetBackground<number>("players/seasons", { player: playerId }),
    `players/seasons ${playerId}`,
  );
  const transfers = must(
    await apiGetBackground<ApiTransfers>("transfers", { player: playerId }),
    `transfers ${playerId}`,
  );
  const moves: CareerMove[] = (transfers[0]?.transfers ?? [])
    .map((t) => ({
      date: t.date,
      type: t.type,
      inId: t.teams.in.id ?? null,
      outId: t.teams.out.id ?? null,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
  const clubIds = new Set<number | null>([
    MANCHESTER_UNITED_TEAM_ID,
    ...moves.flatMap((m) => [m.inId, m.outId]),
  ]);

  const done = new Set(known?.doneSeasons ?? []);
  const seasons: CareerSeason[] = (known?.seasons ?? []).filter((s) => done.has(s.season));

  for (const season of allSeasons) {
    if (done.has(season) || season > current) continue;

    const profile = must(
      await apiGetBackground<ApiPlayerProfile>("players", { id: playerId, season }),
      `players ${playerId}/${season}`,
    );
    for (const [teamId, totals] of totalsByTeam(profile[0])) {
      if (totals.appearances === 0 || YOUTH_TEAM.test(totals.team)) continue;
      if (!clubIds.has(teamId) && !(await isClub(teamId))) continue;

      // Manba o'yinchini keyin o'tgan klubiga ham yozib yuboradi (Cunha 2024 —
      // ham Wolves, ham United). Tarkiblarda uchramasa, u yerda o'ynamagan.
      const record = readSeason(playerId, teamId, await load(teamId, season));
      if (record.covered > 0 ? record.listed === 0 : !clubIds.has(teamId)) continue;

      // Manbaning mavsum hisobi ham xato bo'ladi (Maguire 2022: 31 o'rniga 46
      // o'yin), shuning uchun imkon bo'lsa o'yinlardan sanalgani olinadi
      const { appearances, goals, assists } = record.complete ? record : totals;
      if (appearances === 0) continue;
      seasons.push({
        season,
        teamId,
        team: totals.team,
        logo: totals.logo,
        appearances,
        goals,
        assists,
        zones: record.zones,
      });
    }
    if (season < current) done.add(season);
  }

  return {
    playerId,
    doneSeasons: [...done].sort((a, b) => a - b),
    seasons: seasons.sort((a, b) => a.season - b.season),
    moves,
    form: readForm(playerId, await load(MANCHESTER_UNITED_TEAM_ID, current)),
  };
}
