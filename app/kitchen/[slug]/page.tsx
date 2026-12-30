import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Crumbs, JsonLd, Plate } from "@/components/ui";
import { getKitchen } from "@/lib/queries";
import { url } from "@/lib/site";
import { HANDOVER } from "@/lib/text";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const k = await getKitchen(slug);
  if (!k) return {};
  const menu = k.dishes.filter((d) => d.available).slice(0, 3).map((d) => `${d.name} ₹${d.price}`).join(", ");
  const description = `${menu ? `${menu}. ` : ""}Home-cooked sehri in ${k.area.name}, ${k.area.city}. ${HANDOVER[k.handover]}. Order on WhatsApp.`;
  const title = `${k.name}, ${k.area.name}: home-cooked sehri`;
  return {
    title,
    description,
    alternates: { canonical: `/kitchen/${slug}` },
    openGraph: { title, description, url: `/kitchen/${slug}` },
  };
}

export default async function KitchenPage({ params }: Props) {
  const { slug } = await params;
  const k = await getKitchen(slug);
  if (!k) notFound();
  const onMenu = k.dishes.filter((d) => d.available);
  return (
    <div className="wrap page narrow">
      <Crumbs
        trail={[
          { name: k.area.city, path: `/${k.area.citySlug}` },
          { name: k.area.name, path: `/${k.area.citySlug}/${k.area.slug}` },
          { name: k.name, path: `/kitchen/${k.slug}` },
        ]}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FoodEstablishment",
          name: k.name,
          description: k.about || undefined,
          url: url(`/kitchen/${k.slug}`),
          image: url(`/kitchen/${k.slug}/opengraph-image`),
          servesCuisine: "Indian",
          address: { "@type": "PostalAddress", streetAddress: k.area.name, addressLocality: k.area.city, addressCountry: "IN" },
          hasMenu: {
            "@type": "Menu",
            hasMenuItem: onMenu.map((d) => ({
              "@type": "MenuItem",
              name: d.name,
              description: d.about || undefined,
              offers: { "@type": "Offer", price: d.price, priceCurrency: "INR" },
            })),
          },
        }}
      />
      <div className="kitchen">
        <Plate id={k.id} />
        <div>
          <h1>{k.name}</h1>
          <p>
            {k.area.name}, {k.area.city}
          </p>
          <p>{HANDOVER[k.handover]}</p>
          <p className={k.takingOrders ? "open" : "shut"}>{k.takingOrders ? "Taking orders" : "Not taking orders now"}</p>
        </div>
      </div>
      {k.about && <p className="lead">{k.about}</p>}
      <section>
        <h2>Menu</h2>
        {k.dishes.length === 0 && <p>This kitchen has not added its dishes yet.</p>}
        <ul className="dishes">
          {k.dishes.map((d) => (
            <li key={d.id}>
              <div>
                <h3>{d.name}</h3>
                <p>
                  {d.veg ? "Veg" : "Non-veg"}
                  {d.about && `, ${d.about}`}
                </p>
              </div>
              <strong className="price">₹{d.price}</strong>
              {k.takingOrders && d.available ? (
                <a className="btn wa" href={`/order/${k.slug}?dish=${d.id}`} rel="nofollow" aria-label={`Order ${d.name} on WhatsApp`}>
                  Order on WhatsApp
                </a>
              ) : (
                <span className="shut">Not available now</span>
              )}
            </li>
          ))}
        </ul>
      </section>
      <p className="note">
        You order from {k.name} and pay them directly. {k.fssai && `FSSAI number given by the kitchen: ${k.fssai}.`}
      </p>
    </div>
  );
}
