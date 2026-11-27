import type { NewsInput } from "./news";
import { TAG_COLORS } from "./news-defaults";

type ParseResult = { value: NewsInput } | { error: string };

/** Formadan kelgan ma'lumotni tekshiradi va tozalaydi. */
export function parseNewsInput(body: unknown): ParseResult {
  if (!body || typeof body !== "object") return { error: "Ma'lumot yuborilmadi." };

  const b = body as Record<string, unknown>;
  const title = typeof b.title === "string" ? b.title.trim() : "";
  const excerpt = typeof b.excerpt === "string" ? b.excerpt.trim() : "";

  if (!title || !excerpt) return { error: "Sarlavha va matn majburiy." };
  if (title.length > 120) return { error: "Sarlavha 120 belgidan oshmasligi kerak." };
  if (excerpt.length > 400) return { error: "Matn 400 belgidan oshmasligi kerak." };

  const tag = typeof b.tag === "string" && b.tag.trim() ? b.tag.trim().slice(0, 30) : "Yangilik";
  const tagColor =
    typeof b.tagColor === "string" && (TAG_COLORS as readonly string[]).includes(b.tagColor)
      ? b.tagColor
      : "default";

  const imageRaw = Number(b.image);
  const image = Number.isInteger(imageRaw) && imageRaw >= 1 && imageRaw <= 4 ? imageRaw : 1;

  const meta = typeof b.meta === "string" ? b.meta.trim().slice(0, 60) : "";

  return {
    value: {
      title,
      excerpt,
      tag,
      tagColor,
      image,
      meta,
      featured: b.featured === true,
      published: b.published !== false,
    },
  };
}

/**
 * Multipart formadan kelgan maydonlarni parseNewsInput tushunadigan
 * ko'rinishga keltiradi. Checkbox'lar "true"/"on"/"1" bo'lsa true.
 * Rasm fayli bu yerda emas, route'da alohida saqlanadi.
 */
export function newsBodyFromForm(fd: FormData): Record<string, unknown> {
  const str = (k: string) => (typeof fd.get(k) === "string" ? (fd.get(k) as string) : undefined);
  const bool = (k: string) => {
    const v = str(k);
    if (v === undefined) return undefined;
    return ["true", "on", "1", "yes"].includes(v.toLowerCase());
  };
  return {
    title: str("title"),
    excerpt: str("excerpt"),
    tag: str("tag"),
    tagColor: str("tagColor"),
    image: str("image"),
    meta: str("meta"),
    featured: bool("featured"),
    published: bool("published"),
  };
}
