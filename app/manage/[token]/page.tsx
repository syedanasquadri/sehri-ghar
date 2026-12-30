import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteDish, saveDish, saveKitchen, setDishAvailable, setTakingOrders } from "@/app/actions";
import { CopyButton, DishForm, KitchenForm, Submit } from "@/components/forms";
import { db } from "@/lib/db";
import { GUIDES, guidePath, LANGS } from "@/lib/fssai";
import { SITE_NAME, url } from "@/lib/site";
import { count } from "@/lib/text";

export const metadata: Metadata = {
  title: "Your kitchen",
  robots: { index: false, follow: false },
  referrer: "no-referrer", // the address holds the family's private key
};

type Props = { params: Promise<{ token: string }>; searchParams: Promise<{ done?: string }> };

export default async function Manage({ params, searchParams }: Props) {
  const { token } = await params;
  const { done } = await searchParams;
  const k = await db.kitchen.findUnique({
    where: { editToken: token },
    include: { area: true, dishes: { orderBy: { id: "asc" } } },
  });
  if (!k) notFound();

  const link = url(`/manage/${token}`);
  const page = url(`/kitchen/${k.slug}`);
  const saveText = encodeURIComponent(`My private ${SITE_NAME} link. Don't share it: ${link}`);
  const shareText = encodeURIComponent(`Order home-cooked sehri from ${k.name}: ${page}`);

  return (
    <div className="wrap page narrow">
      <h1>{k.name}</h1>
      {done === "joined" && <p className="good">Your kitchen is saved. Now keep your private link safe.</p>}
      {done === "saved" && <p className="good">Saved.</p>}

      {k.status === "LIVE" ? (
        <section className="box">
          <h2>Your page is live</h2>
          <p>Share it on your WhatsApp status and in your groups.</p>
          <div className="row">
            <a className="btn wa" href={`https://wa.me/?text=${shareText}`} target="_blank" rel="noopener noreferrer">
              Share on WhatsApp
            </a>
            <a className="btn plain" href={page}>
              See my page
            </a>
          </div>
          <form action={setTakingOrders.bind(null, token, !k.takingOrders)}>
            <Submit className={k.takingOrders ? "btn stop" : "btn"}>{k.takingOrders ? "Stop orders for now" : "Take orders again"}</Submit>
          </form>
        </section>
      ) : (
        <section className="box">
          <h2>{k.status === "HIDDEN" ? "Your page is hidden" : "Waiting for approval"}</h2>
          <p>
            {k.status === "HIDDEN"
              ? `${SITE_NAME} has hidden this kitchen. Customers can't see it now.`
              : k.fssai
                ? "We check every kitchen before customers see it."
                : "Add your FSSAI number below. We need it before customers can see your kitchen."}
          </p>
          {k.status === "PENDING" && !k.fssai && (
            <div className="row">
              {LANGS.map((l) => (
                <Link key={l} className="btn plain" href={guidePath(l)} lang={l} target="_blank">
                  {GUIDES[l].title}
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="box">
        <h2>Your private link</h2>
        <p>This link opens this page. Anyone who has it can change your food, so save it and don't share it.</p>
        <div className="row">
          <a className="btn wa" href={`https://wa.me/91${k.phone}?text=${saveText}`} target="_blank" rel="noopener noreferrer">
            Save it in my WhatsApp
          </a>
          <CopyButton text={link} />
        </div>
      </section>

      <section>
        <h2>Your dishes ({count(k.dishes.length, "dish", "dishes")})</h2>
        <ul className="edit">
          {k.dishes.map((d) => (
            <li key={d.id}>
              <div className="line">
                <span>
                  <strong>{d.name}</strong>, ₹{d.price}
                </span>
                <span className={d.available ? "open" : "shut"}>{d.available ? "On the menu" : "Off the menu"}</span>
              </div>
              <div className="row">
                <form action={setDishAvailable.bind(null, token, d.id, !d.available)}>
                  <Submit className="btn plain">{d.available ? "Take off menu" : "Put on menu"}</Submit>
                </form>
                <details>
                  <summary className="btn plain">Change</summary>
                  <DishForm
                    action={saveDish.bind(null, token, d.id)}
                    start={{ dish: d.name, price: String(d.price), food: d.veg ? "veg" : "nonveg", dishAbout: d.about }}
                    button="Save dish"
                  />
                  <form action={deleteDish.bind(null, token, d.id)}>
                    <Submit className="btn stop">Delete {d.name}</Submit>
                  </form>
                </details>
              </div>
            </li>
          ))}
        </ul>
        <details className="box" open={k.dishes.length === 0}>
          <summary className="btn">Add another dish</summary>
          <DishForm action={saveDish.bind(null, token, null)} button="Add dish" />
        </details>
      </section>

      <section className="box">
        <h2>Your kitchen</h2>
        <KitchenForm action={saveKitchen.bind(null, token)} start={{ handover: k.handover, about: k.about }} needsFssai={!k.fssai} />
      </section>
    </div>
  );
}
