import Link from "next/link";
import type { AreaWithCount, KitchenCard } from "@/lib/queries";
import { getNear } from "@/lib/queries";
import { url } from "@/lib/site";
import { count, FOOD, HANDOVER } from "@/lib/text";
import { NearButton } from "./client";

/** Structured data for Google. "<" is escaped so a family's text can't close the script tag. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function Crumbs({ trail }: { trail: { name: string; path: string }[] }) {
  const all = [{ name: "Home", path: "/" }, ...trail];
  return (
    <nav className="crumb" aria-label="Breadcrumb">
      {all.map((c, i) =>
        i < all.length - 1 ? (
          <span key={c.path}>
            <Link href={c.path}>{c.name}</Link> &gt;{" "}
          </span>
        ) : (
          <span key={c.path} aria-current="page">
            {c.name}
          </span>
        ),
      )}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: url(c.path) })),
        }}
      />
    </nav>
  );
}

export function Photo({ kitchen: k, large }: { kitchen: Pick<KitchenCard, "id" | "name" | "photo">; large?: boolean }) {
  const className = large ? "pic large" : "pic";
  if (!k.photo) return large ? null : <div className={className}>No photo yet</div>;
  return <img className={className} src={`/photo/${k.id}?v=${k.photo.version.getTime()}`} alt={`Food from ${k.name}`} loading={large ? "eager" : "lazy"} />;
}

export const ratingText = (k: Pick<KitchenCard, "rating" | "reviews">) =>
  `${k.rating.toFixed(1)} out of 5 (${count(k.reviews, "review")})`;

const SHOWN = 6;

function Row({ kitchen: k }: { kitchen: KitchenCard }) {
  const prices = k.dishes.map((d) => d.price);
  const more = k.dishes.length - SHOWN;
  const path = `/kitchen/${k.slug}`;
  return (
    <li className="row">
      <Photo kitchen={k} />
      <div>
        <h3>
          <Link href={path}>{k.name}</Link>
        </h3>
        <p className="g">
          {k.area.name}, {k.area.city}
        </p>
        <p>
          {k.dishes.slice(0, SHOWN).map((d) => d.name).join(", ")}
          {more > 0 && ` and ${more} more`}
        </p>
        <p className="g">
          {FOOD[k.food]} | {HANDOVER[k.handover]}
        </p>
        {k.reviews > 0 && <p className="rate">{ratingText(k)}</p>}
        {k.km !== null && <p className="ok">About {k.km} km from you</p>}
      </div>
      <div className="act">
        {prices.length > 0 && <b>From ₹{Math.min(...prices)}</b>}
        <Link className="btn" href={path} aria-label={`Contact ${k.name}`}>
          Contact family
        </Link>
      </div>
    </li>
  );
}

export async function KitchenList({ kitchens, empty }: { kitchens: KitchenCard[]; empty: React.ReactNode }) {
  if (!kitchens.length) return <div className="box in">{empty}</div>;
  return (
    <>
      <NearButton on={!!(await getNear())} />
      <ul>
        {kitchens.map((k) => (
          <Row key={k.id} kitchen={k} />
        ))}
      </ul>
    </>
  );
}

export const areaPath = (a: { citySlug: string; slug: string }) => `/${a.citySlug}/${a.slug}`;

export function AreaLinks({ areas, current }: { areas: AreaWithCount[]; current?: number }) {
  return areas.map((a) => (
    <li key={a.id}>
      <Link href={areaPath(a)} aria-current={a.id === current ? "page" : undefined}>
        {a.name} ({a._count.kitchens})
      </Link>
    </li>
  ));
}

/** The list of areas beside the results. */
export function WithAreas({ areas, current, children }: { areas: AreaWithCount[]; current?: number; children: React.ReactNode }) {
  const total = areas.reduce((sum, a) => sum + a._count.kitchens, 0);
  return (
    <div className="two">
      <nav className="box side" aria-label="Areas">
        <h2>Areas</h2>
        <ul className="in">
          <li>
            <Link href="/find">All areas ({total})</Link>
          </li>
          <AreaLinks areas={areas} current={current} />
        </ul>
      </nav>
      <div>{children}</div>
    </div>
  );
}
