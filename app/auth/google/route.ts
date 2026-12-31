import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { safePath, secret, setSigned } from "@/lib/session";
import { url } from "@/lib/site";

// Step 1 of Google sign-in: remember a random "state", then send the person to Google.
export async function GET(req: NextRequest) {
  const state = randomBytes(16).toString("hex");
  const next = safePath(req.nextUrl.searchParams.get("next"));
  await setSigned("sg_oauth", Buffer.from(JSON.stringify({ state, next })).toString("base64url"), 600);
  const query = new URLSearchParams({
    client_id: secret("GOOGLE_CLIENT_ID"),
    redirect_uri: url("/auth/google/callback"),
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  redirect(`https://accounts.google.com/o/oauth2/v2/auth?${query}`);
}
