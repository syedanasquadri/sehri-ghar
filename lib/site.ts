export const SITE_NAME = "SehriGhar";

/** The public address, used in canonical links, the sitemap and share links. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";

export const url = (path: string) => `${SITE_URL}${path}`;
