import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { guidePath, LANGS } from "@/lib/fssai";
import { url } from "@/lib/site";

export const dynamic = "force-dynamic";

/** Only pages with real food on them, so Google spends its visits well. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const kitchens = await db.kitchen.findMany({
    where: { status: "LIVE" },
    orderBy: { updatedAt: "desc" }, // newest first, so the first date seen per area is its latest
    select: { slug: true, updatedAt: true, area: { select: { slug: true, citySlug: true } } },
  });
  const lists = new Map<string, Date>();
  for (const k of kitchens) {
    for (const path of [`/${k.area.citySlug}`, `/${k.area.citySlug}/${k.area.slug}`]) {
      if (!lists.has(path)) lists.set(path, k.updatedAt);
    }
  }
  return [
    { url: url("/") },
    { url: url("/list") },
    ...LANGS.map((l) => ({ url: url(guidePath(l)) })),
    ...[...lists].map(([path, lastModified]) => ({ url: url(path), lastModified })),
    ...kitchens.map((k) => ({ url: url(`/kitchen/${k.slug}`), lastModified: k.updatedAt })),
  ];
}
