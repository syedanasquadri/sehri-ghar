import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";

// Sign-ins are kept in signed cookies: "value.expires.signature". Nobody can
// change the value without SESSION_SECRET, so no session table is needed.

const DAY = 24 * 60 * 60;

export function secret(name: string, min = 1) {
  const value = process.env[name];
  if (!value || value.length < min) throw new Error(`${name} is missing or too short in the environment`);
  return value;
}

const sign = (text: string) => createHmac("sha256", secret("SESSION_SECRET", 32)).update(text).digest("hex");

/** Compares two texts without leaking, through timing, how much of them matched. */
export const same = (a: string, b: string) => timingSafeEqual(Buffer.from(sign(a)), Buffer.from(sign(b)));

export async function setSigned(name: string, value: string, seconds: number) {
  const body = `${value}.${Date.now() + seconds * 1000}`;
  (await cookies()).set(name, `${body}.${sign(`${name}:${body}`)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: seconds,
  });
}

export async function getSigned(name: string) {
  const [value = "", expires = "", mark = ""] = ((await cookies()).get(name)?.value ?? "").split(".");
  const good = same(mark, sign(`${name}:${value}.${expires}`)) && Number(expires) > Date.now();
  return good ? value : null;
}

export const clear = async (name: string) => (await cookies()).delete(name);

// ---------- Customers ----------

export const signInUser = (id: number) => setSigned("sg_user", String(id), 90 * DAY);

/** The signed-in customer, or null. Looked up once per page visit. */
export const getUser = cache(async () => {
  const id = Number(await getSigned("sg_user"));
  return id ? db.user.findUnique({ where: { id } }) : null;
});

/** True only for a customer whose ₹199 is paid and still running. */
export async function hasAccess() {
  const user = await getUser();
  return !!user?.accessUntil && user.accessUntil.getTime() > Date.now();
}

/** Only paths on this site, so a sign-in link can't send people somewhere else. */
export const safePath = (path: string | null | undefined) => (path && /^\/(?![/\\])[^\s\\]*$/.test(path) ? path : "/");

// ---------- Admin ----------

export async function signInAdmin(password: string) {
  if (!same(password, secret("ADMIN_PASSWORD", 16))) return false;
  await setSigned("sg_admin", "yes", 7 * DAY);
  return true;
}

/** Call this first in every admin page AND every admin action. */
export async function requireAdmin() {
  if ((await getSigned("sg_admin")) !== "yes") redirect("/admin/login");
}
