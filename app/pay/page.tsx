import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { PayButton } from "@/components/client";
import { Crumbs } from "@/components/ui";
import { getUser, hasAccess, safePath } from "@/lib/session";
import { ACCESS_PRICE, seasonEndText } from "@/lib/site";

export const metadata: Metadata = { title: "See phone numbers of families", robots: { index: false, follow: true } };

type Props = { searchParams: Promise<{ next?: string; error?: string }> };

export default async function Pay({ searchParams }: Props) {
  const query = await searchParams;
  const next = safePath(typeof query.next === "string" ? query.next : null);
  const [user, open] = await Promise.all([getUser(), hasAccess()]);
  // Google refuses to sign people in inside the browsers of apps like Instagram and Facebook.
  const inApp = /Instagram|FBAN|FBAV|; wv\)/.test((await headers()).get("user-agent") ?? "");
  const back = `/pay?next=${encodeURIComponent(next)}`;
  return (
    <>
      <Crumbs trail={[{ name: "See phone numbers", path: "/pay" }]} />
      <h1>See phone numbers of all families</h1>
      {query.error && (
        <p className="error" role="alert">
          Google sign-in did not work. Please try again.
        </p>
      )}
      {open ? (
        <section className="got">
          <h2>You have paid</h2>
          <p>You can see every family&apos;s phone number until {seasonEndText}.</p>
          <Link className="btn" href={next === "/" ? "/find" : next}>
            Continue
          </Link>
        </section>
      ) : (
        <section className="pay">
          <p className="big">₹{ACCESS_PRICE}</p>
          <p>One payment. You can see every kitchen&apos;s phone and WhatsApp number until {seasonEndText}.</p>
          <p>You pay families separately for the food.</p>
          {user ? (
            <>
              <p>Signed in as {user.email}</p>
              <PayButton about="See phone numbers of all families" next={next === "/" ? "/find" : next} name={user.name} email={user.email}>
                Pay ₹{ACCESS_PRICE}
              </PayButton>
            </>
          ) : inApp ? (
            <p className="error">
              Please open this page in Chrome or Safari to continue. Tap the menu at the top corner and choose &quot;Open in browser&quot;.
            </p>
          ) : (
            <>
              <p>Sign in first, so we remember your payment on any phone.</p>
              <a className="btn" href={`/auth/google?next=${encodeURIComponent(back)}`}>
                Sign in with Google
              </a>
            </>
          )}
          <p className="g">
            By paying you agree to the <Link href="/terms">terms and refund rules</Link>.
          </p>
        </section>
      )}
    </>
  );
}
