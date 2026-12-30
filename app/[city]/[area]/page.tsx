import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AreaLinks, CookBox, Crumbs, JsonLd, KitchenList } from "@/components/ui";
import { getArea, getAreas } from "@/lib/queries";
import { url } from "@/lib/site";
import { count } from "@/lib/text";

type Props = { params: Promise<{ city: string; area: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city, area: slug } = await params;
  const area = await getArea(city, slug);
  if (!area) return {};
  const prices = area.kitchens.flatMap((k) => k.dishes.map((d) => d.price));
  const from = prices.length ? ` from ₹${Math.min(...prices)}` : "";
  return {
    title: `Home-cooked sehri in ${area.name}, ${area.city}`,
    description: `Order sehri${from} from families in ${area.name}, ${area.city}. See dishes and prices, choose pickup or delivery, and message the kitchen on WhatsApp.`,
    alternates: { canonical: `/${city}/${slug}` },
    // An area with no kitchens is a thin page. Google sees it once there is food to show.
    robots: { index: area.kitchens.length > 0, follow: true },
  };
}

export default async function AreaPage({ params }: Props) {
  const { city, area: slug } = await params;
  const area = await getArea(city, slug);
  if (!area) notFound();
  const others = (await getAreas(city)).filter((a) => a.id !== area.id && a._count.kitchens > 0);
  return (
    <div className="wrap page">
      <Crumbs trail={[{ name: area.city, path: `/${city}` }, { name: area.name, path: `/${city}/${slug}` }]} />
      <h1>Home-cooked sehri in {area.name}</h1>
      {area.kitchens.length ? (
        <>
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "ItemList",
              itemListElement: area.kitchens.map((k, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: k.name,
                url: url(`/kitchen/${k.slug}`),
              })),
            }}
          />
          <p className="lead">
            {count(area.kitchens.length, "family is", "families are")} listed in {area.name}, {area.city}. Open a kitchen to see its full menu and order on WhatsApp.
          </p>
          <KitchenList kitchens={area.kitchens} />
        </>
      ) : (
        <p className="lead">No family has listed food in {area.name} yet. If you know someone who cooks well, send them this page.</p>
      )}
      <CookBox area={area.name} />
      {others.length > 0 && (
        <section>
          <h2>Other areas in {area.city}</h2>
          <AreaLinks areas={others} />
        </section>
      )}
    </div>
  );
}
