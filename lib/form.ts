import { FOOD, HANDOVER, readPoint } from "./text";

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

export function failed(state: FormState, form: FormData, err: unknown): FormState {
  const known = err instanceof FormError;
  if (!known) console.error(err);
  return {
    error: known ? err.message : "Something went wrong. Please try again.",
    values: typed(form),
    tries: state.tries + 1,
  };
}

export const text = (form: FormData, key: string, max: number) =>
  String(form.get(key) ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export function readText(form: FormData, key: string, label: string, max: number) {
  const value = text(form, key, max);
  if (value.length < 2) throw new FormError(`Please fill in ${label}.`);
  return value;
}

function choose<T extends object>(form: FormData, key: string, options: T, error: string) {
  const value = text(form, key, 10);
  if (!Object.hasOwn(options, value)) throw new FormError(error);
  return value as keyof T;
}

/** One dish on each line, like "Khichdi kheema - 80". The last number on the line is the price. */
export function readDishes(form: FormData) {
  const lines = String(form.get("dishes") ?? "")
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  if (!lines.length) throw new FormError("Please write at least one dish with its price.");
  if (lines.length > 200) throw new FormError("Please keep the menu under 200 dishes.");
  return lines.map((line) => {
    const m = line.match(/^(.*?)[\s\-–—:=,.]*(?:₹|rs\.?)?\s*(\d{1,5})\s*(?:\/-|rs\.?|rupees)?$/i);
    const name = m?.[1].trim().slice(0, 80) ?? "";
    const price = Number(m?.[2]);
    if (name.length < 2 || !(price >= 1 && price <= 10000)) {
      throw new FormError(`Please write the price after the dish: "${line.slice(0, 40)}". Example: Dal chawal - 50`);
    }
    return { name, price };
  });
}

/** The parts of a listing that a family can change any time. */
export function readKitchen(form: FormData) {
  const point = readPoint(form.get("lat") || NaN, form.get("lng") || NaN);
  return {
    food: choose(form, "food", FOOD, "Please choose veg or non-veg."),
    handover: choose(form, "handover", HANDOVER, "Please choose pickup or delivery."),
    timing: text(form, "timing", 200),
    lat: point?.lat ?? null,
    lng: point?.lng ?? null,
    showLocation: form.get("showLocation") === "on",
  };
}
