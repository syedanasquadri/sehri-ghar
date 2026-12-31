import type { Metadata } from "next";
import Link from "next/link";
import { createListing } from "@/app/actions";
import { ListForm } from "@/components/forms";
import { Crumbs } from "@/components/ui";
import { getAreas } from "@/lib/queries";
import { LISTING_PRICE, seasonEndText, seasonOpen } from "@/lib/site";

export const metadata: Metadata = {
  title: "List your kitchen",
  description: `Do you cook at home? List your kitchen for ₹${LISTING_PRICE}. Customers near you contact you directly. No commission.`,
  alternates: { canonical: "/list" },
};

export default async function ListPage() {
  const areas = await getAreas();
  return (
    <>
      <Crumbs trail={[{ name: "List your kitchen", path: "/list" }]} />
      <h1>List your kitchen</h1>
      {seasonOpen() ? (
        <>
          <p>
            One payment of ₹{LISTING_PRICE}. Your listing stays until {seasonEndText}. Customers contact you directly. No commission.
          </p>
          <ListForm action={createListing} price={LISTING_PRICE} areas={areas.map((a) => [a.id, `${a.name}, ${a.city}`])} />
          <p className="g">
            By listing you agree to the <Link href="/terms">terms and refund rules</Link>.
          </p>
        </>
      ) : (
        <p>Listing is closed for this season.</p>
      )}
    </>
  );
}
