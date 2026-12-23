import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import { prisma } from "./prisma";
import { contentTypeFor, detectExt } from "./uploads";

/**
 * O'yinchi rasmlari o'z serverimizda.
 *
 * Manba (API-Football) rasmni alohida serverdan beradi: u sekin va
 * obunasiz yo'qolishi mumkin. Kunlik sinxronizatsiya rasmlarni yuklab
 * oladi, sayt ularni /players/<id>.png dan beradi.
 *
 * Production: data/players (BADGE_DIR yonida), lokal: ./public/players.
 */

const SOURCE = /^https:\/\/media\.api-sports\.io\/football\/players\/(\d+\.png)$/;
const TIMEOUT_MS = 10_000;
const MAX_BYTES = 1024 * 1024;

function photoDir(): string {
  if (process.env.BADGE_DIR) return join(dirname(process.env.BADGE_DIR), "players");
  return "./public/players";
}

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

/** Manba havolasi o'rniga mahalliy nusxa yo'li; yuklanmagan bo'lsa o'zi. */
export async function localPhoto(url: string | null): Promise<string | null> {
  const name = url?.match(SOURCE)?.[1];
  if (!name) return url;
  return (await exists(join(photoDir(), name))) ? `/players/${name}` : url;
}

export async function readPhoto(name: string): Promise<{ data: Buffer; type: string } | null> {
  if (!/^\d+\.png$/.test(name)) return null;
  try {
    const data = await readFile(join(photoDir(), name));
    // Manba .png nomi ostida JPEG ham beradi — turini baytlardan olamiz
    return { data, type: contentTypeFor(`x.${detectExt(data) ?? "png"}`) };
  } catch {
    return null;
  }
}

/** Bazadagi tashqi rasmlarni yuklab, havolani mahalliysiga almashtiradi. */
export async function localizePhotos(): Promise<{ downloaded: number; failed: number }> {
  const players = await prisma.player.findMany({
    where: { photo: { startsWith: "https://" } },
    select: { id: true, photo: true },
  });
  const dir = photoDir();
  await mkdir(dir, { recursive: true });

  let downloaded = 0;
  let failed = 0;

  for (const p of players) {
    const name = p.photo?.match(SOURCE)?.[1];
    if (!name) continue;
    const path = join(dir, name);

    try {
      if (!(await exists(path))) {
        const response = await fetch(p.photo as string, {
          signal: AbortSignal.timeout(TIMEOUT_MS),
          cache: "no-store",
        });
        if (!response.ok) throw new Error(`javob ${response.status}`);
        const bytes = new Uint8Array(await response.arrayBuffer());
        if (bytes.length > MAX_BYTES || !detectExt(bytes)) throw new Error("rasm emas");
        await writeFile(path, bytes);
        downloaded++;
      }
      await prisma.player.update({ where: { id: p.id }, data: { photo: `/players/${name}` } });
    } catch (error) {
      console.error(`[photos] ${name} yuklanmadi:`, error);
      failed++; // tashqi havola qoladi, keyingi yurishda qayta urinamiz
    }
  }

  return { downloaded, failed };
}
