import type { Metadata } from "next";
import Link from "next/link";
import { ACCESS_PRICE, LISTING_PRICE, seasonEndText, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms and refunds",
  description: `What you pay for on ${SITE_NAME}, and when you get a refund.`,
  alternates: { canonical: "/terms" },
};

export default function Terms() {
  return (
    <>
      <h1>Terms and refunds</h1>
      <h2>What {SITE_NAME} does</h2>
      <p>
        {SITE_NAME} is a directory of home kitchens. We don&apos;t cook, deliver or take money for food. Each family is responsible for its own food, and for following the food rules that apply to it. Ask the family about allergies before you order.
      </p>
      <h2>What you pay for</h2>
      <ul className="points">
        <li>
          Families pay ₹{LISTING_PRICE} to be listed until {seasonEndText}.
        </li>
        <li>
          Customers pay ₹{ACCESS_PRICE} to see the phone numbers of all listed families until {seasonEndText}. The price of food is separate.
        </li>
      </ul>
      <h2>Refunds</h2>
      <ul className="points">
        <li>If a family pays and we don&apos;t list its kitchen, we return the full amount.</li>
        <li>If a customer pays and the phone numbers don&apos;t open, we return the full amount.</li>
        <li>After a kitchen is listed, or the phone numbers have opened, the payment is not returned.</li>
        <li>Refunds go back to the way you paid.</li>
      </ul>
      <p>
        For a refund or any problem, <Link href="/contact">contact us</Link>.
      </p>
      <h2>Reviews and listings</h2>
      <p>Write only about food you ordered yourself. We can remove a listing or a review that is false or abusive, or that puts someone at risk.</p>
    </>
  );
}
