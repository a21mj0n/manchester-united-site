/**
 * Futbolchi karyerasi: bazadagi nusxani o'qish va fonda to'ldirish.
 *
 * Sahifa faqat bazadan o'qiydi — API kaliti bo'lmasa ham ishlaydi.
 */

import { MANCHESTER_UNITED_TEAM_ID } from "@/config/football";
import type { CareerSeason, FormMatch, PlayerCareer } from "@/types/football";
import { fetchPlayerCareer, teamSeasonLoader } from "./football/career";
import { isLine, type Zone, type ZoneCounts } from "./football/zones";
import { prisma } from "./prisma";

/* =============== Ko'rsatish =============== */

/** Bitta klub — sahifadagi bitta qator */
export interface CareerClub {
  teamId: number;
  name: string;
  logo: string | null;
  /** "2023–25", "2025–hozir" */
  period: string;
  /** "Ijara, keyin €50M"; ma'lum bo'lmasa null */
  move: string | null;
  appearances: number;
  goals: number;
  assists: number;
  zones: ZoneCounts;
  /**
   * full — butun davr; since2022 — klubda ilgariroq ham o'ynagan, lekin aniq
   * o'rni faqat 2022-yildan ma'lum; lines — faqat chiziq ma'lum.
   */
  detail: "full" | "since2022" | "lines";
}

export interface CareerView {
  /** Yangisidan eskisiga */
  clubs: CareerClub[];
  form: FormMatch[];
}

const FEE = /(€|&pound;|£|\$)\s*([\d.]+\s*[MK]?)/i;

function moveLabel(teamId: number, moves: PlayerCareer["moves"]): string | null {
  const labels: string[] = [];
  for (const m of moves) {
    if (m.inId !== teamId) continue;
    const type = m.type ?? "";
    const fee = type.match(FEE);
    if (fee) labels.push(`${fee[1].replace("&pound;", "£")}${fee[2].replace(/\s/g, "")}`);
    else if (/^loan$/i.test(type)) labels.push("Ijara");
    else if (/^free/i.test(type)) labels.push("Tekin transfer");
  }
  const [first, ...rest] = labels;
  if (!first) return null;
  const bought = first === "Ijara" ? rest.find((l) => l !== "Ijara") : undefined;
  return bought ? `${first}, keyin ${bought.replace("Tekin", "tekin")}` : first;
}

/**
 * Klubdagi yillar. Mavsum "2022" yanvarda o'tgan o'yinchi uchun 2023-yil
 * demak, shuning uchun mos transfer sanasi bo'lsa yil undan olinadi.
 */
function periodLabel(teamId: number, rows: CareerSeason[], moves: PlayerCareer["moves"]): string {
  const first = rows[0].season;
  const last = rows[rows.length - 1].season;
  const year = (date: string) => Number(date.slice(0, 4));

  const joined = moves.find(
    (m) => m.inId === teamId && year(m.date) >= first && year(m.date) <= first + 1,
  );
  const from = joined ? year(joined.date) : first;
  if (teamId === MANCHESTER_UNITED_TEAM_ID) return `${from}–hozir`;

  const left = moves.findLast(
    (m) => m.outId === teamId && year(m.date) >= last && year(m.date) <= last + 1,
  );
  const to = left ? year(left.date) : last + 1;
  return to > from ? `${from}–${String(to).slice(2)}` : String(from);
}

function toView(career: PlayerCareer): CareerView {
  const byTeam = new Map<number, CareerSeason[]>();
  for (const s of career.seasons) byTeam.set(s.teamId, [...(byTeam.get(s.teamId) ?? []), s]);

  const isUnited = (rows: CareerSeason[]) => rows[0].teamId === MANCHESTER_UNITED_TEAM_ID;
  const clubs = [...byTeam.values()]
    .sort(
      (a, b) =>
        Number(isUnited(b)) - Number(isUnited(a)) ||
        b[b.length - 1].season - a[a.length - 1].season ||
        b[0].season - a[0].season,
    )
    .map((rows): CareerClub => {
      const latest = rows[rows.length - 1];
      const zones: ZoneCounts = {};
      for (const row of rows) {
        for (const [zone, count] of Object.entries(row.zones) as [Zone, number][]) {
          zones[zone] = (zones[zone] ?? 0) + count;
        }
      }
      // Aniq o'rinlar bor joyda qanoti noma'lum eski o'yinlar qo'shilmaydi:
      // ikkalasi bitta maydonda foizlarni chalkashtiradi
      const keys = Object.keys(zones) as Zone[];
      const lines = keys.filter(isLine);
      const mixed = lines.length > 0 && lines.length < keys.length;
      if (mixed) for (const line of lines) delete zones[line];

      const sum = (key: "appearances" | "goals" | "assists") =>
        rows.reduce((total, row) => total + row[key], 0);
      return {
        teamId: latest.teamId,
        name: latest.team,
        logo: latest.logo,
        period: periodLabel(latest.teamId, rows, career.moves),
        move: moveLabel(latest.teamId, career.moves),
        appearances: sum("appearances"),
        goals: sum("goals"),
        assists: sum("assists"),
        zones,
        detail: mixed ? "since2022" : lines.length > 0 ? "lines" : "full",
      };
    });

  return { clubs, form: career.form };
}

/** Karyera hali yig'ilmagan bo'lsa null — sahifa bu bo'limsiz ochiladi. */
export async function getPlayerCareer(playerId: number): Promise<CareerView | null> {
  const row = await prisma.playerCareerArchive.findUnique({ where: { playerId } });
  return row && toView(JSON.parse(row.data) as PlayerCareer);
}

/* =============== To'ldirish =============== */

/** Kunlik yurish yangilaydi; qo'lda qayta ishga tushirish limit sarflamasin */
const REFRESH_MS = 20 * 60 * 60 * 1000;

/** Ketma-ket shuncha o'yinchi yiqilsa manba ishlamayapti — to'xtaymiz */
const MAX_FAILURES = 3;

const state = globalThis as unknown as { careerFill?: Promise<void> };

/**
 * Tarkib karyerasini fonda yig'adi. Birinchi yurish bir necha daqiqa oladi
 * (sinxronizatsiya so'rovi esa 180 soniyada uziladi), shuning uchun
 * kutilmaydi. Ishlab turgan bo'lsa ikkinchisi boshlanmaydi.
 */
export function startCareerFill(): void {
  state.careerFill ??= fillCareers()
    .catch((error) => console.error("[karyera]", error))
    .finally(() => {
      state.careerFill = undefined;
    });
}

async function fillCareers(): Promise<void> {
  const [squad, rows] = await Promise.all([
    prisma.player.findMany({
      where: { apiId: { not: null }, isAcademy: false },
      select: { apiId: true, name: true },
    }),
    prisma.playerCareerArchive.findMany(),
  ]);
  const saved = new Map(rows.map((r) => [r.playerId, r]));
  const load = teamSeasonLoader();

  let updated = 0;
  let failures = 0;
  for (const player of squad) {
    const playerId = player.apiId as number;
    const row = saved.get(playerId);
    if (row && Date.now() - row.savedAt.getTime() < REFRESH_MS) continue;

    try {
      const known = row ? (JSON.parse(row.data) as PlayerCareer) : null;
      const data = JSON.stringify(await fetchPlayerCareer(playerId, load, known));
      await prisma.playerCareerArchive.upsert({
        where: { playerId },
        create: { playerId, data },
        update: { data },
      });
      updated++;
      failures = 0;
    } catch (error) {
      console.error(`[karyera] ${player.name}:`, error);
      if (++failures >= MAX_FAILURES) break;
    }
  }
  console.log(`[karyera] ${updated}/${squad.length} o'yinchi yangilandi`);
}
