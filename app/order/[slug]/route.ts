import { NextResponse, type NextRequest } from "next/server";
import { getKitchen } from "@/lib/queries";
import { SITE_NAME, url } from "@/lib/site";

// Opens WhatsApp through this address so the family's number is never in the
// page itself, where bots could collect it.
export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const k = await getKitchen(slug);
  if (!k) return NextResponse.redirect(url("/"));
  if (!k.takingOrders) return NextResponse.redirect(url(`/kitchen/${slug}`));

  const dish = k.dishes.find((d) => d.id === Number(req.nextUrl.searchParams.get("dish")) && d.available);
  const message = `Assalamu alaikum, I saw ${k.name} on ${SITE_NAME}. I want to order ${dish ? `${dish.name} (₹${dish.price})` : "sehri"}.`;
  const res = NextResponse.redirect(`https://wa.me/91${k.phone}?text=${encodeURIComponent(message)}`);
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("Cache-Control", "no-store");
  return res;
}
