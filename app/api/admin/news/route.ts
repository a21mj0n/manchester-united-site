import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { createNews } from "@/lib/news";
import { newsBodyFromForm, parseNewsInput } from "@/lib/news-validate";
import { saveUpload } from "@/lib/uploads";

/**
 * POST /api/admin/news — yangi yangilik qo'shish.
 * JSON (rasmsiz) yoki multipart (maydonlar + ixtiyoriy `image` fayli).
 */
export async function POST(request: Request) {
  let body: unknown;
  let file: File | null = null;

  try {
    if (request.headers.get("content-type")?.includes("multipart/form-data")) {
      const fd = await request.formData();
      body = newsBodyFromForm(fd);
      // Fayl `imageFile` maydonida; `image` — fon naqshi raqami. Eski
      // mijozlar uchun `image` ostidagi fayl ham qabul qilinadi.
      const f = fd.get("imageFile") ?? fd.get("image");
      if (f instanceof File && f.size > 0) file = f;
    } else {
      body = await request.json();
    }
  } catch {
    return NextResponse.json({ error: "So'rov formati noto'g'ri." }, { status: 400 });
  }

  const parsed = parseNewsInput(body);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  let imageUrl: string | null = null;
  if (file) {
    const saved = await saveUpload(file);
    if ("error" in saved) return NextResponse.json({ error: saved.error }, { status: 400 });
    imageUrl = saved.path;
  }

  try {
    const created = await createNews({ ...parsed.value, imageUrl });
    // Bosh sahifa keshlangan — yangilik darhol ko'rinishi uchun yangilaymiz
    revalidatePath("/");
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("[admin/news] qo'shishda xatolik:", error);
    return NextResponse.json({ error: "Saqlab bo'lmadi." }, { status: 500 });
  }
}
