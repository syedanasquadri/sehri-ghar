import type { Metadata } from "next";
import { createListing } from "@/app/actions";
import { ListForm } from "@/components/forms";
import { getAreas } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "List your home-cooked food free",
  description: "Do you cook sehri at home? List as many dishes as you like for free. Customers near you message you on WhatsApp and pay you directly.",
  alternates: { canonical: "/list" },
};

export default async function ListPage() {
  const areas = await getAreas();
  return (
    <div className="wrap page narrow">
      <h1>List your home-cooked food free</h1>
      <p className="lead">No fee and no commission. Customers message you on WhatsApp and pay you directly.</p>
      <ListForm action={createListing} areas={areas.map((a) => ({ id: a.id, label: `${a.name}, ${a.city}` }))} />
    </div>
  );
}
