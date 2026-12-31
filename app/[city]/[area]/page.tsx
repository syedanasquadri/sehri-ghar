import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { areaPath, Crumbs, JsonLd, KitchenList, WithAreas } from "@/components/ui";
import { findKitchens, getAreas } from "@/lib/queries";
import { url } from "@/lib/site";

type Props = { params: Promise<{ city: string; area: string }> };

const load = cache(async (citySlug: string, slug: string) => {
  const area = (await getAreas()).find((a) => a.citySlug === citySlug && a.slug === slug);
  return area && { area, kitchens: await findKitchens({ areaId: area.id }) };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city, area: slug } = await params;
  const found = await load(city, slug);
  if (!found) return {};
  const { area, kitchens } = found;
  const prices = kitchens.flatMap((k) => k.dishes.map((d) => d.price));
  return {
    title: `Home-cooked sehri in ${area.name}, ${area.city}`,
    description: `Families cooking sehri and home food in ${area.name}, ${area.city}${prices.length ? `, from ₹${Math.min(...prices)}` : ""}. See dishes, prices and reviews, and contact them directly.`,
    alternates: { canonical: areaPath(area) },
    // An area with no kitchens is an empty page. Google sees it once there is food to show.
    robots: { index: kitchens.length > 0, follow: true },
  };
}

export default async function AreaPage({ params }: Props) {
  const { city, area: slug } = await params;
  const found = await load(city, slug);
  if (!found) notFound();
  const { area, kitchens } = found;
  return (
    <>
      <Crumbs trail={[{ name: `${area.name}, ${area.city}`, path: areaPath(area) }]} />
      <WithAreas areas={await getAreas()} current={area.id}>
        <h1>
          Home-cooked sehri in {area.name}, {area.city} ({kitchens.length})
        </h1>
        <KitchenList
          kitchens={kitchens}
          empty={
            <>
              No kitchen in {area.name} yet. Do you cook? <Link href="/list">List your kitchen</Link>.
            </>
          }
        />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ItemList",
            itemListElement: kitchens.map((k, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: k.name,
              url: url(`/kitchen/${k.slug}`),
            })),
          }}
        />
      </WithAreas>
    </>
  );
}
