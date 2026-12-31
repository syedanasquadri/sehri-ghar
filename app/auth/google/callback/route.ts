import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { clear, getSigned, safePath, same, secret, signInUser } from "@/lib/session";
import { url } from "@/lib/site";

type Profile = { sub: string; email: string; name?: string };

/** Swaps Google's one-time code for the person's profile. Runs only on the server. */
async function getProfile(code: string): Promise<Profile> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      code,
      client_id: secret("GOOGLE_CLIENT_ID"),
      client_secret: secret("GOOGLE_CLIENT_SECRET"),
      redirect_uri: url("/auth/google/callback"),
      grant_type: "authorization_code",
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Google token failed: ${res.status}`);
  const { access_token } = (await res.json()) as { access_token: string };
  const info = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${access_token}` },
    cache: "no-store",
  });
  if (!info.ok) throw new Error(`Google profile failed: ${info.status}`);
  return info.json();
}

// Step 2 of Google sign-in: Google sends the person back here with a code.
export async function GET(req: NextRequest) {
  const saved = await getSigned("sg_oauth");
  await clear("sg_oauth");
  const { state, next } = saved ? JSON.parse(Buffer.from(saved, "base64url").toString()) : { state: "", next: "/" };
  const q = req.nextUrl.searchParams;
  const code = q.get("code");
  // The state must match the one from step 1, so nobody can sign a person in to someone else's account.
  if (!code || !state || !same(q.get("state") ?? "", state)) redirect("/pay?error=signin");

  try {
    const { sub, email, name } = await getProfile(code);
    const data = { email, name: (name || email.split("@")[0]).slice(0, 80) };
    const user = await db.user.upsert({ where: { googleId: sub }, create: { googleId: sub, ...data }, update: data });
    await signInUser(user.id);
  } catch (err) {
    console.error(err);
    redirect("/pay?error=signin");
  }
  redirect(safePath(next));
}
