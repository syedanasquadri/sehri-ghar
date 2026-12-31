import type { MetadataRoute } from "next";
import { getLiveSlugs } from "@/lib/queries";
import { url } from "@/lib/site";

export const dynamic = "force-dynamic";

/** Only pages with real food on them, so Google spends its visits well. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const kitchens = await getLiveSlugs(); // newest first, so the first date seen for an area is its latest
  const areas = new Map<string, Date>();
  for (const { area, updatedAt } of kitchens) {
    const path = `/${area.citySlug}/${area.slug}`;
    if (!areas.has(path)) areas.set(path, updatedAt);
  }
  return [
    { url: url("/") },
    { url: url("/list") },
    ...[...areas].map(([path, lastModified]) => ({ url: url(path), lastModified })),
    ...kitchens.map((k) => ({ url: url(`/kitchen/${k.slug}`), lastModified: k.updatedAt })),
  ];
}
