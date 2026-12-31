import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { saveReview } from "@/app/actions";
import { Gallery } from "@/components/client";
import { ReviewForm } from "@/components/forms";
import { areaPath, Crumbs, JsonLd, ratingText } from "@/components/ui";
import { getContact, getKitchen, getReviews } from "@/lib/queries";
import { getUser, hasAccess } from "@/lib/session";
import { ACCESS_PRICE, SITE_NAME, url } from "@/lib/site";
import { FOOD, HANDOVER } from "@/lib/text";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const k = await getKitchen(slug);
  if (!k) return {};
  const title = `${k.name} - home food in ${k.area.name}, ${k.area.city}`;
  const menu = k.dishes.slice(0, 4).map((d) => `${d.name} ₹${d.price}`).join(", ");
  const description = `${menu}. ${FOOD[k.food]}. ${HANDOVER[k.handover]}. See the menu and contact the family directly.`;
  return {
    title,
    description,
    alternates: { canonical: `/kitchen/${slug}` },
    openGraph: {
      title,
      description,
      url: `/kitchen/${slug}`,
      images: k.photos.slice(0, 1).map((p) => `/photo/${p.id}`),
    },
  };
}

/** Shown only after hasAccess() is true, so the number is never in the page for anyone else. */
async function Contact({ id, name }: { id: number; name: string }) {
  const c = await getContact(id);
  const message = encodeURIComponent(`Assalamu alaikum, I found ${name} on ${SITE_NAME}. I want to order food.`);
  return (
    <section className="got">
      <h2>Contact {name}</h2>
      <p>
        {c.ownerName}: <a href={`tel:+91${c.phone}`}>{`${c.phone.slice(0, 5)} ${c.phone.slice(5)}`}</a>
      </p>
      <p className="btns">
        <a className="btn" href={`https://wa.me/91${c.phone}?text=${message}`} target="_blank" rel="noopener noreferrer">
          WhatsApp
        </a>
        <a className="btn o" href={`tel:+91${c.phone}`}>
          Call
        </a>
        {c.showLocation && c.lat !== null && (
          <a className="btn o" href={`https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`} target="_blank" rel="noopener noreferrer">
            Directions
          </a>
        )}
      </p>
      {!(c.showLocation && c.lat !== null) && <p>Ask the family for its exact location when you order.</p>}
    </section>
  );
}

export default async function KitchenPage({ params }: Props) {
  const { slug } = await params;
  const k = await getKitchen(slug);
  if (!k) notFound();
  const [open, user, reviews] = await Promise.all([hasAccess(), getUser(), getReviews(k.id)]);
  const mine = reviews.find((r) => r.userId === user?.id);
  const payPath = `/pay?next=${encodeURIComponent(`/kitchen/${slug}`)}`;
  return (
    <>
      <Crumbs
        trail={[
          { name: k.area.name, path: areaPath(k.area) },
          { name: k.name, path: `/kitchen/${slug}` },
        ]}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FoodEstablishment",
          name: k.name,
          url: url(`/kitchen/${slug}`),
          image: k.photos.length ? k.photos.map((p) => url(`/photo/${p.id}`)) : undefined,
          servesCuisine: "Indian",
          address: { "@type": "PostalAddress", streetAddress: k.area.name, addressLocality: k.area.city, addressCountry: "IN" },
          aggregateRating: k.reviews
            ? { "@type": "AggregateRating", ratingValue: k.rating.toFixed(1), reviewCount: k.reviews }
            : undefined,
          hasMenu: {
            "@type": "Menu",
            hasMenuItem: k.dishes.map((d) => ({
              "@type": "MenuItem",
              name: d.name,
              offers: { "@type": "Offer", price: d.price, priceCurrency: "INR" },
            })),
          },
        }}
      />
      <h1>{k.name}</h1>
      <p className="g">
        {k.area.name}, {k.area.city}
      </p>
      {k.reviews > 0 && (
        <p className="rate">
          <a href="#reviews">{ratingText(k)}</a>
        </p>
      )}
      <Gallery photos={k.photos.map((p) => `/photo/${p.id}`)} name={k.name} />

      {open ? (
        <Contact id={k.id} name={k.name} />
      ) : (
        <section className="pay">
          <h2>Phone number: XXXXX XXXXX</h2>
          <p>Pay ₹{ACCESS_PRICE} once to see the phone numbers of all families.</p>
          <Link className="btn" href={payPath}>
            See phone number - ₹{ACCESS_PRICE}
          </Link>
          {!user && (
            <p>
              Already paid? <Link href={payPath}>Sign in</Link>
            </p>
          )}
        </section>
      )}

      <table>
        <thead>
          <tr>
            <th scope="col">Dish</th>
            <th scope="col" className="r">
              Price
            </th>
          </tr>
        </thead>
        <tbody>
          {k.dishes.map((d) => (
            <tr key={d.id}>
              <td>{d.name}</td>
              <td className="r">₹{d.price}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table>
        <tbody>
          <tr>
            <th scope="row">Food type</th>
            <td>{FOOD[k.food]}</td>
          </tr>
          <tr>
            <th scope="row">Pickup or delivery</th>
            <td>{HANDOVER[k.handover]}</td>
          </tr>
          {k.timing && (
            <tr>
              <th scope="row">Timing</th>
              <td>{k.timing}</td>
            </tr>
          )}
          {k.km !== null && (
            <tr>
              <th scope="row">Distance</th>
              <td>About {k.km} km from you</td>
            </tr>
          )}
        </tbody>
      </table>

      <section className="box" id="reviews">
        <h2>Reviews ({k.reviews})</h2>
        <div className="in">
          {reviews.length === 0 && <p>No reviews yet.</p>}
          <ul className="reviews">
            {reviews.map((r) => (
              <li key={r.id}>
                <p>
                  <b>{r.rating} out of 5</b> - {r.user.name.split(" ")[0]},{" "}
                  <span className="g">
                    {r.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}
                  </span>
                </p>
                <p>{r.text}</p>
              </li>
            ))}
          </ul>
          {open ? (
            <>
              <h3>{mine ? "Change your review" : "Ordered from them? Write a review"}</h3>
              <ReviewForm key={mine?.id ?? "new"} action={saveReview.bind(null, k.id, slug)} start={mine ? { rating: String(mine.rating), text: mine.text } : {}} />
            </>
          ) : (
            <p className="g">Only customers who have paid can write reviews.</p>
          )}
        </div>
      </section>
    </>
  );
}
