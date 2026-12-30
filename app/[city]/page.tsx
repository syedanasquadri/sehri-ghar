import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AreaLinks, CookBox, Crumbs } from "@/components/ui";
import { getAreas } from "@/lib/queries";

type Props = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  const areas = await getAreas(city);
  if (!areas.length) return {};
  const name = areas[0].city;
  return {
    title: `Home-cooked sehri in ${name}`,
    description: `Find families cooking sehri in ${name} this Ramzan. Pick your area, see dishes and prices, and order on WhatsApp.`,
    alternates: { canonical: `/${city}` },
    robots: { index: areas.some((a) => a._count.kitchens > 0), follow: true },
  };
}

export default async function CityPage({ params }: Props) {
  const { city } = await params;
  const areas = await getAreas(city);
  if (!areas.length) notFound();
  const name = areas[0].city;
  return (
    <div className="wrap page">
      <Crumbs trail={[{ name, path: `/${city}` }]} />
      <h1>Home-cooked sehri in {name}</h1>
      <p className="lead">Choose your area to see which families are cooking.</p>
      <AreaLinks areas={areas} />
      <CookBox />
    </div>
  );
}
