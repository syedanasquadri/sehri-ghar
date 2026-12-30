import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource/baloo-2/latin-700.css";
import "@fontsource/hind/latin-400.css";
import "@fontsource/hind/latin-600.css";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}: home-cooked sehri near you`, template: `%s | ${SITE_NAME}` },
  description: "Find home-cooked sehri from families in your area this Ramzan. See dishes and prices, and order on WhatsApp.",
  openGraph: { siteName: SITE_NAME, type: "website", locale: "en_IN" },
};

export const viewport: Viewport = { themeColor: "#1B1E4B" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header className="top">
          <div className="wrap">
            <Link href="/" className="brand">
              {SITE_NAME}
            </Link>
            <Link href="/list">List your food free</Link>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="foot">
          <div className="wrap">
            <p>
              {SITE_NAME} is a free listing site. Families cook and sell their own food. You order from them and pay them directly.
            </p>
            <Link href="/privacy">Privacy and safety</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
