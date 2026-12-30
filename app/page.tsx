import type { Metadata } from "next";
import { AreaLinks, CookBox, JsonLd, KitchenList } from "@/components/ui";
import { getAreas, getLatest } from "@/lib/queries";
import { SITE_NAME, url } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [areas, latest] = await Promise.all([getAreas(), getLatest()]);
  const cities = [...new Set(areas.map((a) => a.city))];
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: url("/") }} />
      <section className="hero">
        <div className="wrap">
          <h1>Ghar ka sehri, from families near you</h1>
          <p>Find home-cooked sehri in your area, see the price, and order on WhatsApp.</p>
          <a className="btn" href="#areas">
            Find sehri in my area
          </a>
        </div>
        <svg aria-hidden="true">
          <defs>
            <pattern id="homes" width="390" height="86" patternUnits="userSpaceOnUse">
              <path fill="#7A5A8C" d="M0 0h390v22H0z" />
              <path fill="#F6A55B" d="M0 22h390v64H0z" />
              <path fill="#0F1130" d="M0 86V40h46V22h58v24h34V12h12V2h14v10h36v26h40V24h54v22h30V16h18V4h12v12h36v70z" />
              <path fill="#FFC36B" d="M16 52h12v14H16zM62 36h12v14H62zM82 36h12v14H82zM152 28h13v16h-13zM176 28h13v16h-13zM254 38h12v14h-12zM340 32h13v16h-13zM364 32h13v16h-13z" />
            </pattern>
          </defs>
          <rect width="100%" height="86" fill="url(#homes)" />
        </svg>
      </section>
      <div className="wrap page">
        {latest.length > 0 && (
          <section>
            <h2>Taking orders now</h2>
            <KitchenList kitchens={latest} />
          </section>
        )}
        <div id="areas" className="page">
          {cities.map((city) => (
            <section key={city}>
              <h2>Home-cooked sehri in {city}</h2>
              <AreaLinks areas={areas.filter((a) => a.city === city)} />
            </section>
          ))}
        </div>
        <CookBox />
      </div>
    </>
  );
}
