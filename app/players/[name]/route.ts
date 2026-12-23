import { NextResponse } from "next/server";

import { readPhoto } from "@/lib/photos";

/** GET /players/<id>.png — serverga ko'chirilgan o'yinchi rasmi. */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const photo = await readPhoto((await params).name);
  if (!photo) return new NextResponse(null, { status: 404 });

  return new NextResponse(new Uint8Array(photo.data), {
    headers: {
      "Content-Type": photo.type,
      "Cache-Control": "public, max-age=604800",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
