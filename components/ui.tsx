import Link from "next/link";
import type { AreaWithCount, KitchenCard } from "@/lib/queries";
import { SITE_NAME, url } from "@/lib/site";
import { count, HANDOVER } from "@/lib/text";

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
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          {all.map((c, i) => (
            <li key={c.path}>
              {i < all.length - 1 ? <Link href={c.path}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.name,
            item: url(c.path),
          })),
        }}
      />
    </>
  );
}

const PLATES = [
  ["#F6A55B", "#EBC04B", "#7A3B1E"],
  ["#8FB7D9", "#E3A857", "#F8E08A"],
  ["#C9B5DE", "#F0CF63", "#FFF6DC"],
  ["#E8B9A0", "#8C3F1D", "#D98B4A"],
];

/** A drawn plate stands in until photo upload is added. */
export function Plate({ id }: { id: number }) {
  const [cloth, food, top] = PLATES[id % PLATES.length];
  return (
    <svg className="plate" aria-hidden="true" viewBox="0 0 104 104" style={{ background: cloth }}>
      <circle cx="52" cy="52" r="41" fill="#fff" />
      <circle cx="52" cy="52" r="32" fill={food} />
      <g fill={top}>
        <circle cx="42" cy="44" r="6" />
        <circle cx="60" cy="41" r="4.5" />
        <circle cx="64" cy="59" r="6.5" />
        <circle cx="47" cy="64" r="5" />
      </g>
      <path fill="#3F7D3A" d="M50 50q7-7 12-1-7 5-12 1zM36 56q4-7 9-3-3 6-9 3z" />
    </svg>
  );
}

const SHOWN = 3;

export function KitchenList({ kitchens }: { kitchens: KitchenCard[] }) {
  return (
    <ul className="cards">
      {kitchens.map((k) => (
        <li key={k.id} className="card">
          <Plate id={k.id} />
          <div>
            <h3>
              <Link href={`/kitchen/${k.slug}`}>{k.name}</Link>
            </h3>
            <p>
              {k.area.name}, {HANDOVER[k.handover].toLowerCase()}
            </p>
            <ul className="menu">
              {k.dishes.slice(0, SHOWN).map((d) => (
                <li key={d.id}>
                  <span>{d.name}</span>
                  <strong>₹{d.price}</strong>
                </li>
              ))}
            </ul>
            {k.dishes.length > SHOWN && <p>and {count(k.dishes.length - SHOWN, "more dish", "more dishes")}</p>}
            <p className={k.takingOrders ? "open" : "shut"}>{k.takingOrders ? "Taking orders" : "Not taking orders now"}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function AreaLinks({ areas }: { areas: AreaWithCount[] }) {
  return (
    <ul className="areas">
      {areas.map((a) => (
        <li key={a.id}>
          <Link href={`/${a.citySlug}/${a.slug}`}>
            <span>{a.name}</span>
            <small>{a._count.kitchens ? count(a._count.kitchens, "kitchen") : "No kitchens yet"}</small>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function CookBox({ area }: { area?: string }) {
  return (
    <section className="cook">
      <div>
        <h2>Do you cook sehri{area ? ` in ${area}` : ""}?</h2>
        <p>List as many dishes as you like on {SITE_NAME}, free. Customers message you on WhatsApp and pay you directly.</p>
      </div>
      <Link className="btn" href="/list">
        List your food free
      </Link>
    </section>
  );
}
