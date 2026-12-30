import { HANDOVER, type HandoverKey } from "./text";

export type FormState = { error: string; values: Record<string, string>; tries: number };

/** A mistake the person can fix. Its message is shown on the form. */
export class FormError extends Error {}

/** Everything the person typed, sent back so a mistake never empties the form. */
export function typed(form: FormData) {
  const values: Record<string, string> = {};
  for (const [key, value] of form) {
    if (typeof value === "string" && !key.startsWith("$")) values[key] = value;
  }
  return values;
}

const text = (form: FormData, key: string, max: number) =>
  String(form.get(key) ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export function readText(form: FormData, key: string, label: string, max: number) {
  const value = text(form, key, max);
  if (value.length < 2) throw new FormError(`Please fill in ${label}.`);
  return value;
}

export function readDish(form: FormData) {
  const name = readText(form, "dish", "the dish name", 60);
  const price = Number(text(form, "price", 6));
  if (!Number.isInteger(price) || price < 10 || price > 5000) {
    throw new FormError("Please enter a price between ₹10 and ₹5000.");
  }
  const food = text(form, "food", 10);
  if (food !== "veg" && food !== "nonveg") throw new FormError("Please choose veg or non-veg.");
  return { name, price, veg: food === "veg", about: text(form, "dishAbout", 200) };
}

export function readKitchen(form: FormData) {
  const handover = text(form, "handover", 10);
  if (!Object.hasOwn(HANDOVER, handover)) throw new FormError("Please choose pickup or delivery.");
  return { handover: handover as HandoverKey, about: text(form, "about", 600) };
}

export function readFssai(form: FormData) {
  const digits = text(form, "fssai", 30).replace(/\D/g, "");
  if (digits && digits.length !== 14) {
    throw new FormError("An FSSAI number has 14 digits. Leave it empty if you don't have one yet.");
  }
  return digits || null;
}
