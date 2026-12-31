import type { Metadata } from "next";
import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: `What ${SITE_NAME} saves, who can see it, and how to remove it.`,
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <>
      <h1>Privacy</h1>
      <h2>If you list your kitchen</h2>
      <ul className="points">
        <li>Everyone can see your kitchen name, area, dishes, prices, photos and reviews.</li>
        <li>Only customers who have paid can see your name and phone number.</li>
        <li>They can also see your exact location, unless you remove that tick on your form. Everyone else sees only an approximate distance.</li>
      </ul>
      <h2>If you are a customer</h2>
      <ul className="points">
        <li>We save your name and email from Google, your payment, and any review you write. Your first name shows with your review.</li>
        <li>When you ask for kitchens near you, your location is kept in your own browser for one day. We use it only to work out distances.</li>
      </ul>
      <h2>Payments</h2>
      <p>Razorpay handles all payments. We don't save your card or UPI details.</p>
      <h2>Sharing and removal</h2>
      <p>
        We don&apos;t sell your details. To see, correct or remove them, <Link href="/contact">contact us</Link>.
      </p>
    </>
  );
}
