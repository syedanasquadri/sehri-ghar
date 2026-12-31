import { db } from "@/lib/db";

// A photo never changes after it is added, so browsers can keep it for ever.
// Before a kitchen is listed, only its private key (?key=...) opens its photos.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) return new Response(null, { status: 404 });
  const key = new URL(request.url).searchParams.get("key");
  const photo = await db.photo.findFirst({ where: { id, kitchen: key ? { editToken: key } : { status: "LIVE" } } });
  if (!photo) return new Response(null, { status: 404 });
  return new Response(photo.data, {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": `${key ? "private" : "public"}, max-age=31536000, immutable`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
