export type Position = "GK" | "DF" | "MF" | "FW";

export interface Player {
  id: number;
  /** API-Football'dagi identifikator — statistika sahifasi havolasi uchun */
  apiId?: number;
  num: number;
  name: string;
  pos: Position;
  posName: string;
  /** Demo ma'lumotda bor, API dan kelganda bo'lmaydi */
  country?: string;
  /** API-Football dan keladi */
  age?: number;
  photo?: string;
  /** Akademiya yoki zaxira o'yinchisi (hisoblanadi, API bermaydi) */
  isAcademy?: boolean;
  /** Statistika sahifasi ochiladimi: manba ulangan yoki arxivda bor */
  hasStats?: boolean;
}

export interface Fixture {
  id: number;
  /** API-Football fixture id — bo'lsa tafsilot sahifasi ochiladi */
  fixtureId?: number;
  /** Aniq boshlanish vaqti (ISO, UTC) — manba bersa */
  utcDate?: string;
  date: string;
  time: string;
  home: string;
  away: string;
  comp: string;
  venue: string;
  homeBadge?: string | null;
  awayBadge?: string | null;
}

export interface Result {
  id: number;
  /** API-Football fixture id — bo'lsa tafsilot sahifasi ochiladi */
  fixtureId?: number;
  /** Aniq boshlanish vaqti (ISO, UTC) — manba bersa */
  utcDate?: string;
  date: string;
  home: string;
  away: string;
  homeScore: number;
  awayScore: number;
  comp: string;
  homeBadge?: string | null;
  awayBadge?: string | null;
}

export interface Standing {
  pos: number;
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gd: string;
  points: number;
  isUnited?: boolean;
  badge?: string | null;
}

/** Erkin litsenziyali surat. Muallif va litsenziya saytda ko'rsatilishi shart. */
export interface CreditedPhoto {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  author: string;
  license: string;
  licenseUrl?: string;
  /** Asl nusxa sahifasi (Wikimedia Commons) */
  source: string;
}

export interface TimelineItem {
  year: string;
  title: string;
  text: string;
  photos?: CreditedPhoto[];
}

export interface Legend {
  init: string;
  name: string;
  role: string;
  text: string;
  img?: string;
}

export interface JoinRequest {
  name: string;
  city: string;
  contact: string;
  since?: number;
}
