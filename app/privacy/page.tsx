import type { Metadata } from "next";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy and safety",
  description: `What ${SITE_NAME} saves about a kitchen, what customers can see, and how to be removed.`,
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <div className="wrap page narrow">
      <h1>Privacy and safety</h1>
      <section>
        <h2>If you list your kitchen</h2>
        <p>We save your kitchen name, WhatsApp number, area, FSSAI number and dishes. We use them only to run your listing.</p>
        <p>
          Customers see your kitchen name, area, FSSAI number and dishes. They get your WhatsApp number when they tap the order button. We never ask for your address, so share it only with people who have ordered.
        </p>
      </section>
      <section>
        <h2>If you order food</h2>
        <p>
          You don't need an account, and we don't save your name or number. You talk to the family on WhatsApp and pay them directly. {SITE_NAME} does not cook, deliver or take payment.
        </p>
        <p>Tell the family about any allergy before you order.</p>
      </section>
      {CONTACT_EMAIL && (
        <section>
          <h2>Remove a listing or report a problem</h2>
          <p>
            Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        </section>
      )}
    </div>
  );
}
