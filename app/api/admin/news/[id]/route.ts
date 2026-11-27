import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { deleteNews, updateNews } from "@/lib/news";
import { newsBodyFromForm, parseNewsInput } from "@/lib/news-validate";
import { prisma } from "@/lib/prisma";
import { deleteUpload, saveUpload } from "@/lib/uploads";

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/**
 * PATCH /api/admin/news/[id] — tahrirlash yoki nashr holatini o'zgartirish.
 * JSON yoki multipart (maydonlar + `image` fayli; `removeImage=true` — rasmni olib tashlash).
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = parseId((await params).id);
  if (id === null) return NextResponse.json({ error: "ID noto'g'ri." }, { status: 400 });

  let body: unknown;
  let file: File | null = null;
  let removeImage = false;
  try {
    if (request.headers.get("content-type")?.includes("multipart/form-data")) {
      const fd = await request.formData();
      body = newsBodyFromForm(fd);
      // Fayl `imageFile` maydonida; `image` — fon naqshi raqami. Eski
      // mijozlar uchun `image` ostidagi fayl ham qabul qilinadi.
      const f = fd.get("imageFile") ?? fd.get("image");
      if (f instanceof File && f.size > 0) file = f;
      removeImage = fd.get("removeImage") === "true";
    } else {
      body = await request.json();
    }
  } catch {
    return NextResponse.json({ error: "So'rov formati noto'g'ri." }, { status: 400 });
  }

  // Faqat nashr holatini almashtirish
  if (body && typeof body === "object" && Object.keys(body).length === 1 && "published" in body) {
    const published = (body as { published: unknown }).published;
    if (typeof published !== "boolean") {
      return NextResponse.json({ error: "published mantiqiy qiymat bo'lishi kerak." }, { status: 400 });
    }
    try {
      const updated = await updateNews(id, { published });
      revalidatePath("/");
      return NextResponse.json(updated);
    } catch {
      return NextResponse.json({ error: "Yangilik topilmadi." }, { status: 404 });
    }
  }

  const parsed = parseNewsInput(body);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const existing = await prisma.newsPost.findUnique({ where: { id }, select: { imageUrl: true } });
  if (!existing) return NextResponse.json({ error: "Yangilik topilmadi." }, { status: 404 });

  let imageUrl = existing.imageUrl;
  if (file) {
    const saved = await saveUpload(file);
    if ("error" in saved) return NextResponse.json({ error: saved.error }, { status: 400 });
    await deleteUpload(existing.imageUrl);
    imageUrl = saved.path;
  } else if (removeImage) {
    await deleteUpload(existing.imageUrl);
    imageUrl = null;
  }

  try {
    const updated = await updateNews(id, { ...parsed.value, imageUrl });
    revalidatePath("/");
    return NextResponse.json(updated);
  } catch (error) {
    console.error("[admin/news] tahrirlashda xatolik:", error);
    return NextResponse.json({ error: "Saqlab bo'lmadi." }, { status: 500 });
  }
}

/** DELETE /api/admin/news/[id] */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = parseId((await params).id);
  if (id === null) return NextResponse.json({ error: "ID noto'g'ri." }, { status: 400 });

  try {
    const existing = await prisma.newsPost.findUnique({ where: { id }, select: { imageUrl: true } });
    const deleted = await deleteNews(id);
    await deleteUpload(existing?.imageUrl);
    revalidatePath("/");
    return NextResponse.json(deleted);
  } catch {
    return NextResponse.json({ error: "Yangilik topilmadi." }, { status: 404 });
  }
}
