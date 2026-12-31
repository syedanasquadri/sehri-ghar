import type { Metadata } from "next";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact us",
  description: `Contact ${SITE_NAME} about a listing, a payment or a problem.`,
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  return (
    <>
      <h1>Contact us</h1>
      <p>For help with a listing, a payment, a refund or a problem with a kitchen, write to us:</p>
      <p className="big">{CONTACT_EMAIL ? <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> : "Email coming soon"}</p>
      <p>For payments, please send the date and the email or phone number you used.</p>
    </>
  );
}
