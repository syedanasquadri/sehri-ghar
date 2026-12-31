export const SITE_NAME = "SehriGhar";

/** The public address, used in canonical links, the sitemap and Google sign-in. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";

export const url = (path: string) => `${SITE_URL}${path}`;

/** Prices in rupees. Change them here and every page follows. */
export const LISTING_PRICE = 299;
export const ACCESS_PRICE = 199;

/** Both payments last until this day ends in India. Move it if the moon says so. */
export const SEASON_END = new Date(`${process.env.NEXT_PUBLIC_SEASON_END || "2027-03-11"}T23:59:59+05:30`);
export const seasonOpen = () => Date.now() < SEASON_END.getTime();
export const seasonEndText = SEASON_END.toLocaleDateString("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

/** How many photos a family can add. */
export const MAX_PHOTOS = 10;
