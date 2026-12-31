import type { Metadata } from "next";
import Link from "next/link";
import { AreaLinks, JsonLd, KitchenList } from "@/components/ui";
import { findKitchens, getAreas, getNear } from "@/lib/queries";
import { ACCESS_PRICE, LISTING_PRICE, SITE_NAME, url } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [areas, kitchens, near] = await Promise.all([getAreas(), findKitchens({ take: 10 }), getNear()]);
  const cities = [...new Set(areas.map((a) => a.city))];
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: url("/") }} />
      <h1>Home-cooked sehri from families near you</h1>
      {cities.map((city) => (
        <section className="box" key={city}>
          <h2>Find home kitchens in {city}</h2>
          <ul className="in areas">
            <AreaLinks areas={areas.filter((a) => a.city === city)} />
          </ul>
        </section>
      ))}
      <section>
        <h2 className="title">{near ? "Home kitchens near you" : "New home kitchens"}</h2>
        <KitchenList kitchens={kitchens} empty="No kitchens yet. Be the first family to list." />
        {kitchens.length === 10 && <Link href="/find">See all kitchens</Link>}
      </section>
      <section className="box how">
        <h2>How it works</h2>
        <div className="in steps">
          <div>
            <h3>For customers</h3>
            <ol>
              <li>Search your area, or see kitchens near you.</li>
              <li>Pay ₹{ACCESS_PRICE} once to see all phone numbers.</li>
              <li>Call or WhatsApp the family and order.</li>
            </ol>
            <Link className="btn o" href="/pay">
              See phone numbers - ₹{ACCESS_PRICE}
            </Link>
          </div>
          <div>
            <h3>For families</h3>
            <ol>
              <li>Fill in one simple form.</li>
              <li>Pay ₹{LISTING_PRICE} to list your kitchen.</li>
              <li>Customers contact you directly.</li>
            </ol>
            <Link className="btn" href="/list">
              List your kitchen - ₹{LISTING_PRICE}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
