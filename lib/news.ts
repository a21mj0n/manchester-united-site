import { prisma } from "./prisma";
import { DEFAULT_NEWS, type NewsItem } from "./news-defaults";

type NewsRow = Awaited<ReturnType<typeof prisma.newsPost.findMany>>[number];

function toItem(p: NewsRow): NewsItem {
  return {
    title: p.title,
    excerpt: p.excerpt,
    tag: p.tag,
    tagColor: p.tagColor,
    image: p.image,
    imageUrl: p.imageUrl ?? undefined,
    meta: p.meta,
    featured: p.featured,
    sourceName: p.sourceName ?? undefined,
    sourceUrl: p.sourceUrl ?? undefined,
  };
}

export interface NewsPage {
  items: NewsItem[];
  page: number;
  pages: number;
}

/**
 * Nashr qilingan yangiliklar, sahifalab. Baza bo'sh bo'lsa (masalan,
 * yangi o'rnatilgan sayt) bo'lim bo'm-bo'sh ko'rinmasligi uchun
 * standart kartalar ko'rsatiladi.
 */
export async function getNewsPage(requested: number, size: number): Promise<NewsPage> {
  try {
    const where = { published: true };
    const total = await prisma.newsPost.count({ where });
    if (total === 0) return { items: DEFAULT_NEWS.slice(0, size), page: 1, pages: 1 };

    const pages = Math.ceil(total / size);
    const page = Math.min(Math.max(1, requested), pages);
    const posts = await prisma.newsPost.findMany({
      where,
      orderBy: [
        { featured: "desc" },
        { publishedAt: { sort: "desc", nulls: "last" } },
        { createdAt: "desc" },
        { id: "desc" },
      ],
      skip: (page - 1) * size,
      take: size,
    });
    return { items: posts.map(toItem), page, pages };
  } catch (error) {
    console.error("[news] bazadan o'qib bo'lmadi:", error);
    return { items: DEFAULT_NEWS.slice(0, size), page: 1, pages: 1 };
  }
}

/** Admin uchun — nashr qilinmaganlari ham. */
export async function getAllNews() {
  return prisma.newsPost.findMany({ orderBy: { createdAt: "desc" } });
}

export interface NewsInput {
  title: string;
  excerpt: string;
  tag: string;
  tagColor: string;
  image: number;
  /** Yuklangan rasm yo'li; null — rasm yo'q (fon naqshi) */
  imageUrl?: string | null;
  meta: string;
  featured: boolean;
  published: boolean;
}

export async function createNews(data: NewsInput) {
  return prisma.newsPost.create({ data, select: { id: true } });
}

export async function updateNews(id: number, data: Partial<NewsInput>) {
  return prisma.newsPost.update({ where: { id }, data, select: { id: true } });
}

export async function deleteNews(id: number) {
  return prisma.newsPost.delete({ where: { id }, select: { id: true } });
}
