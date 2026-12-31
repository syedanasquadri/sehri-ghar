import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import "./globals.css";
import { signOutUser } from "@/app/actions";
import { SearchForm } from "@/components/client";
import { areaPath } from "@/components/ui";
import { getAreas } from "@/lib/queries";
import { getUser } from "@/lib/session";
import { LISTING_PRICE, SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic"; // every page reads the sign-in cookie or the database

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} - Home food directory`, template: `%s | ${SITE_NAME}` },
  description: "Find families who cook sehri and home food near you. See dishes, prices and reviews, and contact them directly.",
  openGraph: { siteName: SITE_NAME, type: "website", locale: "en_IN" },
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  const [areas, user] = await Promise.all([getAreas(), getUser()]);
  return (
    <html lang="en-IN">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <div className="bar">
          <div className="w">
            {user ? (
              <form action={signOutUser}>
                {user.name} <button className="link">Sign out</button>
              </form>
            ) : (
              <span>Home food directory</span>
            )}
            <Link href="/list">List your kitchen - ₹{LISTING_PRICE}</Link>
          </div>
        </div>
        <header className="head">
          <div className="w">
            <Link className="logo" href="/">
              {SITE_NAME}
              <small>Home Food Directory</small>
            </Link>
            <Suspense>
              <SearchForm areas={areas.map((a) => ({ slug: a.slug, path: areaPath(a), name: a.name }))} />
            </Suspense>
          </div>
        </header>
        <main id="main">
          <div className="w">{children}</div>
        </main>
        <footer>
          <div className="w">
            <p>{SITE_NAME} only lists home kitchens. Families cook and sell their own food. You order and pay them directly.</p>
            <p>
              <Link href="/terms">Terms and refunds</Link> | <Link href="/privacy">Privacy</Link> | <Link href="/contact">Contact us</Link>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
