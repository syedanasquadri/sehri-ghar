import { db } from "@/lib/db";

// The address has the photo's version in it (?v=...), so browsers can keep it for ever.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const kitchenId = Number((await params).id) || 0;
  const photo = await db.photo.findFirst({ where: { kitchenId, kitchen: { status: "LIVE" } } });
  if (!photo) return new Response(null, { status: 404 });
  return new Response(photo.data, {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
