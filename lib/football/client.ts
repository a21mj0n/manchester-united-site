/**
 * API-Football uchun yagona client — barcha so'rovlar shu yerdan o'tadi.
 *
 * Kalit faqat serverda (FOOTBALL_API_KEY) saqlanadi; brauzer API bilan
 * bevosita gaplashmaydi — Next.js server komponentlari va route
 * handlerlar oraliq qatlam bo'ladi.
 *
 * API xatolarni ham HTTP 200 bilan qaytarishi mumkin (errors maydoni),
 * shuning uchun ikkalasi ham tekshiriladi. Har qanday xatolikda null —
 * chaqiruvchi tomon zaxira manbaga (baza/TheSportsDB/demo) tushadi va
 * maxfiy tafsilotlar frontendga chiqmaydi.
 */

import { unstable_cache } from "next/cache";

const BASE = process.env.API_FOOTBALL_BASE_URL || "https://v3.football.api-sports.io";
const TIMEOUT_MS = 8000;

export function hasFootballKey(): boolean {
  return Boolean(process.env.FOOTBALL_API_KEY);
}

/* =========================================================
   Limitni asrash
   =========================================================
   Bepul tarifda ayrim so'rovlar doim xato qaytaradi (masalan
   joriy mavsum yoki next/last parametri). Next.js keshi muddati
   tugagach so'rov qaytadan ketadi — kuniga 100 ta limit shunday
   behuda sarflanadi.

   Shuning uchun xato bergan so'rov qisqa muddatga "to'xtatiladi":
   tarif xatosi o'z-o'zidan tuzalmaydi (uzoq kutamiz), tarmoq
   xatosi esa o'tkinchi bo'lishi mumkin (qisqa kutamiz).
   Ro'yxat xotirada — jarayon qayta ishga tushsa tozalanadi. */

const PLAN_COOLDOWN_MS = 6 * 60 * 60 * 1000;
const ERROR_COOLDOWN_MS = 60 * 1000;
/** Limit tugaganda hamma so'rovlar shuncha vaqtga to'xtatiladi */
const QUOTA_COOLDOWN_MS = 60 * 60 * 1000;

const cooldowns = new Map<string, number>();
let quotaBlockedUntil = 0;

function isPlanError(errors: unknown): boolean {
  return (
    typeof errors === "object" &&
    errors !== null &&
    !Array.isArray(errors) &&
    "plan" in errors
  );
}

interface ApiEnvelope<T> {
  errors?: unknown;
  results?: number;
  response?: T[];
}

/** Bir vaqtda kelgan bir xil so'rovlar API ga bitta bo'lib boradi */
const inFlight = new Map<string, Promise<Answer<unknown>>>();

interface Answer<T> {
  /** Javob API dan olingan vaqt */
  at: number;
  data: T[];
}

/**
 * GET so'rov. Muvaffaqiyatda response massivi, xatolikda null.
 * revalidate — Next.js data kesh muddati (soniya); bir xil so'rov shu
 * muddat ichida API ga qayta bormaydi, limit tejaladi.
 *
 * Faqat muvaffaqiyatli javob keshlanadi. fetch'ning o'z keshi bu yerda
 * yaramaydi: API "juda ko'p so'rov" xatosini ham HTTP 200 bilan beradi va
 * u bir soat keshda qolib, o'yin sahifasi chala ko'rinardi.
 */
export async function apiGet<T>(
  endpoint: string,
  params: Record<string, string | number>,
  revalidate: number,
): Promise<T[] | null> {
  const key = process.env.FOOTBALL_API_KEY;
  if (!key) return null;

  const query = new URLSearchParams(
    Object.entries(params).map(([k, v]) => [k, String(v)]),
  ).toString();
  const url = `${BASE}/${endpoint}${query ? `?${query}` : ""}`;

  const cacheKey = `${endpoint}?${query}`;
  const load = () => requestOnce<T>(endpoint, url, cacheKey, key);
  // Xatoda load() exception tashlaydi — unstable_cache uni saqlamaydi
  const cached = unstable_cache(load, ["api-football", BASE, cacheKey], { revalidate });

  try {
    const answer = await cached();
    // Yangilash yiqilsa unstable_cache eski javobni cheksiz qaytaraveradi:
    // obuna tugaganda sayt eski ro'yxatda qotib qolardi. Juda eskirgan
    // javob o'rniga yangisini kutamiz, u ham bo'lmasa — null (zaxira manba).
    const expired = Date.now() - answer.at > 2 * revalidate * 1000;
    return expired ? (await load()).data : answer.data;
  } catch (error) {
    if (!(error instanceof Paused)) console.error(`[football] ${endpoint}:`, error);
    return null;
  }
}

/**
 * Fon so'rovlari orasidagi masofa: daqiqasiga 150 ta. Limit daqiqasiga 300,
 * qolgan yarmi saytga kirgan odamlar so'rovlari uchun bo'sh turadi.
 */
const BACKGROUND_GAP_MS = 400;
let nextBackgroundAt = 0;

async function backgroundSlot(): Promise<void> {
  const at = Math.max(Date.now(), nextBackgroundAt);
  nextBackgroundAt = at + BACKGROUND_GAP_MS;
  await new Promise((resolve) => setTimeout(resolve, at - Date.now()));
}

/**
 * Keshsiz GET — faqat fon vazifalari uchun (karyera yig'ish): javoblari katta
 * va bir marta o'qiladi, Next.js keshini to'ldirishi shart emas.
 * Limit va xato to'xtatishlari apiGet bilan bir xil, ustiga sekinlatilgan.
 */
export async function apiGetBackground<T>(
  endpoint: string,
  params: Record<string, string | number>,
): Promise<T[] | null> {
  const key = process.env.FOOTBALL_API_KEY;
  if (!key) return null;

  const query = new URLSearchParams(
    Object.entries(params).map(([k, v]) => [k, String(v)]),
  ).toString();
  try {
    await backgroundSlot();
    return (await requestOnce<T>(endpoint, `${BASE}/${endpoint}?${query}`, `${endpoint}?${query}`, key)).data;
  } catch (error) {
    if (!(error instanceof Paused)) console.error(`[football] ${endpoint}:`, error);
    return null;
  }
}

function requestOnce<T>(
  endpoint: string,
  url: string,
  cacheKey: string,
  key: string,
): Promise<Answer<T>> {
  const running = inFlight.get(cacheKey);
  if (running) return running as Promise<Answer<T>>;

  const started = request<T>(endpoint, url, cacheKey, key)
    .then((data) => ({ at: Date.now(), data }))
    .finally(() => inFlight.delete(cacheKey));
  inFlight.set(cacheKey, started);
  return started;
}

/** So'rov hozircha to'xtatilgan — xato allaqachon yozilgan, takrorlanmaydi */
class Paused extends Error {}

async function request<T>(
  endpoint: string,
  url: string,
  cacheKey: string,
  key: string,
): Promise<T[]> {
  const now = Date.now();
  if (now < quotaBlockedUntil || now < (cooldowns.get(cacheKey) ?? 0)) {
    throw new Paused(`${endpoint}: so'rov vaqtincha to'xtatilgan`);
  }

  try {
    const response = await fetch(url, {
      headers: { "x-apisports-key": key },
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    // Kunlik limit tugagan bo'lsa boshqa so'rovlarni ham to'xtatamiz
    const remaining = response.headers.get("x-ratelimit-requests-remaining");
    if (remaining !== null && Number(remaining) <= 0) {
      quotaBlockedUntil = Date.now() + QUOTA_COOLDOWN_MS;
      console.error("[football] kunlik limit tugadi — so'rovlar to'xtatildi");
    }

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = (await response.json()) as ApiEnvelope<T>;

    const errors = data.errors;
    const hasErrors =
      errors &&
      ((Array.isArray(errors) && errors.length > 0) ||
        (typeof errors === "object" && Object.keys(errors).length > 0));
    if (hasErrors) {
      const plan = isPlanError(errors);
      if (plan) cooldowns.set(cacheKey, Date.now() + PLAN_COOLDOWN_MS);
      throw new Error(
        `${plan ? "(tarif yopiq) " : ""}${JSON.stringify(errors).slice(0, 300)}`,
      );
    }

    cooldowns.delete(cacheKey);
    return data.response ?? [];
  } catch (error) {
    if (Date.now() >= (cooldowns.get(cacheKey) ?? 0)) {
      cooldowns.set(cacheKey, Date.now() + ERROR_COOLDOWN_MS);
    }
    throw error;
  }
}
