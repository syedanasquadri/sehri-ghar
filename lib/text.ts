// Small pure helpers. No server code here, so the seed script can use them too.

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

export const HANDOVER = {
  PICKUP: "Pickup",
  DELIVERY: "Home delivery",
  BOTH: "Pickup or home delivery",
} as const;

export type HandoverKey = keyof typeof HANDOVER;

/** "919876543210", "09876543210" and "98765 43210" all become "9876543210". */
export function cleanPhone(raw: string) {
  const digits = raw.replace(/\D/g, "").replace(/^(?:91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export const count = (n: number, word: string, many = `${word}s`) => `${n} ${n === 1 ? word : many}`;
