import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "sg_admin";
const WEEK = 60 * 60 * 24 * 7;

function secret(name: "ADMIN_PASSWORD" | "SESSION_SECRET") {
  const value = process.env[name];
  if (!value || value.length < 16) throw new Error(`${name} must be set, with 16 or more characters`);
  return value;
}

const sign = (text: string) => createHmac("sha256", secret("SESSION_SECRET")).update(text).digest("hex");

// Comparing hashes keeps both sides the same length, which timingSafeEqual needs.
const same = (a: string, b: string) => timingSafeEqual(Buffer.from(sign(a)), Buffer.from(sign(b)));

export async function signIn(password: string) {
  if (!same(password, secret("ADMIN_PASSWORD"))) return false;
  const expires = String(Date.now() + WEEK * 1000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: WEEK,
  });
  return true;
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
}

/** Call this first in every admin page AND every admin action. */
export async function requireAdmin() {
  const [expires = "", mark = ""] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!same(mark, sign(expires)) || !(Number(expires) > Date.now())) redirect("/admin/login");
}
