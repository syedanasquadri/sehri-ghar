// Small pure helpers. No server code here, so the seed script and the browser can use them too.

export function slugify(text: string) {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60)
    .replace(/^-+|-+$/g, "");
}

export const FOOD = { VEG: "Veg only", NONVEG: "Non-veg", BOTH: "Veg and non-veg" } as const;
export const HANDOVER = { PICKUP: "Pickup", DELIVERY: "Home delivery", BOTH: "Pickup and home delivery" } as const;

/** "919876543210", "09876543210" and "98765 43210" all become "9876543210". */
export function cleanPhone(raw: string) {
  const digits = raw.replace(/\D/g, "").replace(/^(?:91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export const count = (n: number, word: string, many = `${word}s`) => `${n} ${n === 1 ? word : many}`;

export type Point = { lat: number; lng: number };

/** Accepts only places in and around India, so a typo or a fake value is dropped. */
export function readPoint(lat: unknown, lng: unknown): Point | null {
  const p = { lat: Number(lat), lng: Number(lng) };
  return p.lat > 6 && p.lat < 38 && p.lng > 68 && p.lng < 98 ? p : null;
}

/**
 * Distance in km, rounded to half a kilometre. The kitchen is first moved to the
 * nearest point on a 500 m grid, so nobody can work out a home's exact place by
 * asking for distances from many spots.
 */
export function kmBetween(customer: Point, kitchen: Point) {
  const grid = (n: number) => Math.round(n * 200) / 200;
  const rad = Math.PI / 180;
  const a = customer.lat * rad;
  const b = grid(kitchen.lat) * rad;
  const dLng = (grid(kitchen.lng) - customer.lng) * rad;
  const h = Math.sin((b - a) / 2) ** 2 + Math.cos(a) * Math.cos(b) * Math.sin(dLng / 2) ** 2;
  return Math.max(0.5, Math.round(2 * 6371 * Math.asin(Math.sqrt(h)) * 2) / 2);
}
