import "server-only";
import { createHmac } from "node:crypto";
import type { PaymentKind } from "@/generated/prisma/client";
import { db } from "./db";
import { FormError } from "./form";
import { same, secret } from "./session";
import { ACCESS_PRICE, LISTING_PRICE, SEASON_END, seasonOpen } from "./site";

/** What the browser needs to open Razorpay's payment window. */
export type Order = { key: string; orderId: string; paise: number };

async function createOrder(kind: PaymentKind, owner: { kitchenId: number } | { userId: number }): Promise<Order> {
  if (!seasonOpen()) throw new FormError("Payments are closed for this season.");
  const key = secret("RAZORPAY_KEY_ID");
  const rupees = kind === "LISTING" ? LISTING_PRICE : ACCESS_PRICE;
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${key}:${secret("RAZORPAY_KEY_SECRET")}`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ amount: rupees * 100, currency: "INR", notes: { kind, ...owner } }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Razorpay order failed: ${res.status} ${await res.text()}`);
  const { id } = (await res.json()) as { id: string };
  await db.payment.create({ data: { kind, rupees, orderId: id, until: SEASON_END, ...owner } });
  return { key, orderId: id, paise: rupees * 100 };
}

export const orderListing = (kitchenId: number) => createOrder("LISTING", { kitchenId });
export const orderAccess = (userId: number) => createOrder("ACCESS", { userId });

/**
 * Gives the person what they paid for. The browser and Razorpay's webhook both
 * call this, in any order and maybe twice, so only the first call does anything.
 */
async function markPaid(orderId: string, paymentId: string) {
  await db.$transaction(async (tx) => {
    const { count } = await tx.payment.updateMany({
      where: { orderId, paidAt: null },
      data: { paidAt: new Date(), paymentId },
    });
    if (!count) return;
    const p = await tx.payment.findUniqueOrThrow({ where: { orderId } });
    if (p.userId) await tx.user.update({ where: { id: p.userId }, data: { accessUntil: p.until } });
    if (p.kitchenId) {
      await tx.kitchen.update({ where: { id: p.kitchenId }, data: { paidUntil: p.until } });
      await tx.kitchen.updateMany({ where: { id: p.kitchenId, status: "UNPAID" }, data: { status: "PENDING" } });
    }
  });
}

const hmac = (text: string, key: string) => createHmac("sha256", key).update(text).digest("hex");

/** Checks the signature Razorpay gives the browser after a payment. */
export async function confirmPayment(orderId: string, paymentId: string, signature: string) {
  if (!same(signature, hmac(`${orderId}|${paymentId}`, secret("RAZORPAY_KEY_SECRET")))) return false;
  await markPaid(orderId, paymentId);
  return true;
}

/** Razorpay calls the webhook itself, so a payment counts even if the customer closes the page. */
export async function handleWebhook(rawBody: string, signature: string) {
  if (!same(signature, hmac(rawBody, secret("RAZORPAY_WEBHOOK_SECRET")))) return false;
  const event = JSON.parse(rawBody);
  const payment = event.payload?.payment?.entity;
  if (event.event === "payment.captured" && payment?.order_id) await markPaid(payment.order_id, payment.id);
  return true;
}
