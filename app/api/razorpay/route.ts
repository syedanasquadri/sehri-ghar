import { handleWebhook } from "@/lib/payments";

// Razorpay calls this after every payment. The signature is made from the exact
// text it sent, so the body is read as text and not parsed first.
export async function POST(req: Request) {
  const good = await handleWebhook(await req.text(), req.headers.get("x-razorpay-signature") ?? "");
  return new Response(null, { status: good ? 200 : 400 });
}
