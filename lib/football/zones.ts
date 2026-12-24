/**
 * Maydondagi o'rinlar (zonalar).
 *
 * API o'yinchi uchun faqat umumiy guruhni beradi ("Attacker"). Aniq o'rin
 * tarkibdagi `grid` ("qator:ustun") va qatorlar tuzilishidan chiqariladi:
 * 1-qator — darvozabon, qator oshgani sari oldinga; 1-ustun — chap qanot.
 *
 * Bu faqat 2022/23 mavsumidan ishonchli. Undan oldin manba ustunlarni
 * aralash bergan (o'ng himoyachi Wan-Bissaka — 1-ustun, Mazraoui — yarim
 * himoya qatorida), shuning uchun eski o'yinlarda faqat chiziq ma'lum:
 * himoya, yarim himoya yoki hujum.
 */

/**
 * Shu sanadan boshlab `grid` ga ishonamiz. Mavsum yili emas, sana: Braziliyada
 * 2022-mavsum yanvarda boshlangan.
 */
const GRID_RELIABLE_SINCE = "2022-07-01";

export type Zone =
  | "GK"
  | "LB" | "LCB" | "CB" | "RCB" | "RB"
  | "LWB" | "RWB"
  | "DM" | "CM" | "LM" | "RM"
  | "LAM" | "AM" | "RAM"
  | "LW" | "ST" | "RW"
  /** Qanoti noma'lum: faqat chiziq */
  | Line;

export type Line = "DEF" | "MID" | "ATT";

/** Tik maydonda (hujum yuqoriga) o'rin: x 0-100, y 0-124 */
export const ZONES: Record<Zone, { x: number; y: number; label: string }> = {
  GK: { x: 50, y: 109, label: "Darvozabon" },
  LB: { x: 17, y: 88, label: "Chap himoyachi" },
  LCB: { x: 31, y: 93, label: "Chap markaziy himoyachi" },
  CB: { x: 50, y: 95, label: "Markaziy himoyachi" },
  RCB: { x: 69, y: 93, label: "O'ng markaziy himoyachi" },
  RB: { x: 83, y: 88, label: "O'ng himoyachi" },
  LWB: { x: 14, y: 70, label: "Chap qanot himoyachisi" },
  RWB: { x: 86, y: 70, label: "O'ng qanot himoyachisi" },
  DM: { x: 50, y: 78, label: "Tayanch yarim himoyachi" },
  CM: { x: 50, y: 62, label: "Markaziy yarim himoyachi" },
  LM: { x: 17, y: 54, label: "Chap yarim himoyachi" },
  RM: { x: 83, y: 54, label: "O'ng yarim himoyachi" },
  LAM: { x: 32, y: 40, label: "Chap hujumkor yarim himoyachi" },
  AM: { x: 50, y: 45, label: "Hujumkor yarim himoyachi" },
  RAM: { x: 68, y: 40, label: "O'ng hujumkor yarim himoyachi" },
  LW: { x: 17, y: 30, label: "Chap qanot hujumchisi" },
  ST: { x: 50, y: 20, label: "Markaziy hujumchi" },
  RW: { x: 83, y: 30, label: "O'ng qanot hujumchisi" },
  DEF: { x: 50, y: 91, label: "Himoya chizig'i" },
  MID: { x: 50, y: 60, label: "Yarim himoya chizig'i" },
  ATT: { x: 50, y: 25, label: "Hujum chizig'i" },
};

const LINES: Record<string, Zone> = { G: "GK", D: "DEF", M: "MID", F: "ATT" };

export function isLine(zone: Zone): zone is Line {
  return zone === "DEF" || zone === "MID" || zone === "ATT";
}

/** Asosiy tarkibdagi o'yinchining o'rni; manba bermagan bo'lsa null. */
export function starterZone(
  player: { pos: string | null; grid: string | null },
  allGrids: (string | null)[],
  /** O'yin sanasi, ISO */
  date: string,
): Zone | null {
  if (date >= GRID_RELIABLE_SINCE) return zoneOf(player.grid, allGrids);
  return LINES[player.pos ?? ""] ?? null;
}

const BACK_LINES: Record<number, Zone[]> = {
  2: ["LCB", "RCB"],
  3: ["LCB", "CB", "RCB"],
  4: ["LB", "LCB", "RCB", "RB"],
  5: ["LWB", "LCB", "CB", "RCB", "RWB"],
};

/** Qanotlari bor yarim himoya qatori: chetdagilar qanotda, qolganlari markazda */
function wideRow(col: number, size: number, threeAtBack: boolean): Zone {
  if (col === 1) return threeAtBack ? "LWB" : "LM";
  if (col === size) return threeAtBack ? "RWB" : "RM";
  return "CM";
}

/**
 * Tarkibdagi hamma `grid` qiymatlari ichidan bitta o'yinchining zonasi.
 * Manba o'rinni bermagan yoki qator tushunarsiz bo'lsa null.
 */
function zoneOf(grid: string | null, all: (string | null)[]): Zone | null {
  const [row, col] = (grid ?? "").split(":").map(Number);
  if (!row || !col) return null;
  if (row === 1) return "GK";

  const sizes = new Map<number, number>();
  for (const g of all) {
    const r = Number((g ?? "").split(":")[0]);
    if (r) sizes.set(r, (sizes.get(r) ?? 0) + 1);
  }
  const size = sizes.get(row) ?? 0;
  const last = Math.max(...sizes.keys());
  if (col > size || last < 4) return null;

  if (row === 2) return BACK_LINES[size]?.[col - 1] ?? null;

  const strikers = sizes.get(last) ?? 0;
  if (row === last) {
    if (size < 3) return "ST";
    if (col === 1) return "LW";
    return col === size ? "RW" : "ST";
  }

  if (size >= 4) return wideRow(col, size, sizes.get(2) === 3);

  const midRows = last - 3;
  if (midRows === 1) return "CM"; // 4-3-3, 3-3-4
  if (row === 3) return size <= 2 ? "DM" : "CM"; // 4-2-3-1 tayanchi; 4-3-1-2
  if (row < last - 1) return "CM"; // 4-1-2-1-2 dagi o'rta qator

  // Hujumchilar ortidagi qator
  if (size === 1) return "AM";
  if (size === 2) {
    if (strikers >= 3) return "CM"; // 4-1-2-3
    return col === 1 ? "LAM" : "RAM";
  }
  if (col === 2) return "AM";
  if (strikers === 1) return col === 1 ? "LW" : "RW"; // 4-2-3-1
  return col === 1 ? "LM" : "RM"; // 4-1-3-2
}

export type ZoneCounts = Partial<Record<Zone, number>>;

/** Ko'p o'ynagan o'rindan boshlab */
export function sortedZones(counts: ZoneCounts): { zone: Zone; count: number; share: number }[] {
  const rows = Object.entries(counts) as [Zone, number][];
  const total = rows.reduce((sum, [, n]) => sum + n, 0);
  return rows
    .filter(([zone]) => zone in ZONES)
    .sort((a, b) => b[1] - a[1])
    .map(([zone, count]) => ({ zone, count, share: count / total }));
}
