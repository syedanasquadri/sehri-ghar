import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { saveKitchen, savePhoto } from "@/app/actions";
import { CopyButton, PayButton } from "@/components/client";
import { EditForm, PhotoForm } from "@/components/forms";
import { db } from "@/lib/db";
import { LISTING_PRICE, seasonEndText, SITE_NAME, url } from "@/lib/site";

export const metadata: Metadata = {
  title: "Your kitchen",
  robots: { index: false, follow: false },
  referrer: "no-referrer", // the address holds the family's private key
};

type Props = { params: Promise<{ token: string }>; searchParams: Promise<{ saved?: string }> };

export default async function Manage({ params, searchParams }: Props) {
  const { token } = await params;
  const { saved } = await searchParams;
  const k = await db.kitchen.findUnique({
    where: { editToken: token },
    include: { area: true, dishes: { orderBy: { id: "asc" } }, photo: true },
  });
  if (!k) notFound();

  const link = url(`/manage/${token}`);
  const page = url(`/kitchen/${k.slug}`);
  const wa = (text: string, phone = "") => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;

  return (
    <>
      <h1>{k.name}</h1>
      <p className="g">
        {k.area.name}, {k.area.city}
      </p>
      {saved && <p className="got">Saved.</p>}

      {k.status === "UNPAID" && (
        <section className="pay">
          <h2>Last step: pay to list your kitchen</h2>
          <p className="big">₹{LISTING_PRICE}</p>
          <p>One payment. Your listing stays until {seasonEndText}.</p>
          <PayButton token={token} about={`List ${k.name}`} next={`/manage/${token}`} name={k.ownerName} phone={`+91${k.phone}`}>
            Pay ₹{LISTING_PRICE}
          </PayButton>
        </section>
      )}
      {k.status === "PENDING" && (
        <section className="got">
          <h2>Payment received</h2>
          <p>We check every kitchen before customers see it. You don&apos;t need to do anything now.</p>
        </section>
      )}
      {k.status === "LIVE" && (
        <section className="got">
          <h2>Your kitchen is listed</h2>
          <p>Share your page on your WhatsApp status and in your groups.</p>
          <p className="btns">
            <a className="btn" href={wa(`Order home food from ${k.name}: ${page}`)} target="_blank" rel="noopener noreferrer">
              Share on WhatsApp
            </a>
            <a className="btn o" href={page}>
              See my page
            </a>
          </p>
        </section>
      )}
      {k.status === "HIDDEN" && (
        <section className="pay">
          <h2>Your kitchen is not shown now</h2>
          <p>Please contact us to know why.</p>
        </section>
      )}

      <section className="box">
        <h2>Save your private link</h2>
        <div className="in">
          <p>Use this link to change your food, prices or photo. Anyone who has it can change your listing, so don&apos;t share it.</p>
          <p className="btns">
            <a className="btn" href={wa(`My private ${SITE_NAME} link. Don't share it: ${link}`, `91${k.phone}`)} target="_blank" rel="noopener noreferrer">
              Save it in my WhatsApp
            </a>
            <CopyButton text={link} />
          </p>
        </div>
      </section>

      <section className="box">
        <h2>Food photo</h2>
        <div className="in">
          {k.photo && (
            <img className="pic large" src={`data:image/jpeg;base64,${Buffer.from(k.photo.data).toString("base64")}`} alt="Your food" />
          )}
          <PhotoForm action={savePhoto.bind(null, token)} />
        </div>
      </section>

      <section className="box">
        <h2>Change your listing</h2>
        <div className="in">
          <EditForm
            action={saveKitchen.bind(null, token)}
            start={{
              phone: k.phone,
              dishes: k.dishes.map((d) => `${d.name} - ${d.price}`).join("\n"),
              food: k.food,
              handover: k.handover,
              timing: k.timing,
              lat: k.lat?.toString() ?? "",
              lng: k.lng?.toString() ?? "",
              showLocation: k.showLocation ? "on" : "",
            }}
          />
        </div>
      </section>
    </>
  );
}
