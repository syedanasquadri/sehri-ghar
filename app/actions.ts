"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Status } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { failed, FormError, readDishes, readKitchen, readText, text, typed, type FormState } from "@/lib/form";
import { confirmPayment, orderAccess, orderListing, type Order } from "@/lib/payments";
import { clear, getUser, hasAccess, requireAdmin, signInAdmin } from "@/lib/session";
import { MAX_PHOTOS } from "@/lib/site";
import { cleanPhone, slugify } from "@/lib/text";

// ---------- Families: the token in their private link is the permission ----------

async function kitchenFor(token: string) {
  const kitchen = await db.kitchen.findUnique({ where: { editToken: token } });
  if (!kitchen) throw new FormError("This link does not work any more.");
  return kitchen;
}

function readPhone(form: FormData) {
  const phone = cleanPhone(text(form, "phone", 20));
  if (!phone) throw new FormError("Please enter a 10-digit mobile number.");
  return phone;
}

export async function createListing(state: FormState, form: FormData): Promise<FormState> {
  let token = "";
  try {
    if (form.get("website")) throw new FormError("Please try again."); // hidden field, only bots fill it
    const name = readText(form, "name", "your kitchen name", 60);
    const ownerName = readText(form, "ownerName", "your name", 60);
    const phone = readPhone(form);
    const area = await db.area.findUnique({ where: { id: Number(form.get("areaId")) || 0 } });
    if (!area) throw new FormError("Please choose your area.");
    const dishes = readDishes(form);
    const rest = readKitchen(form);
    if (await db.kitchen.findFirst({ where: { phone, status: { in: ["PENDING", "LIVE"] } } })) {
      throw new FormError("This number is already listed. Use your private link to change your listing.");
    }

    const base = `${slugify(name) || "kitchen"}-${area.slug}`;
    const taken = await db.kitchen.findUnique({ where: { slug: base } });
    token = randomBytes(24).toString("base64url");
    await db.kitchen.create({
      data: {
        ...rest,
        name,
        ownerName,
        phone,
        slug: taken ? `${base}-${randomBytes(3).toString("hex")}` : base,
        areaId: area.id,
        editToken: token,
        dishes: { create: dishes },
      },
    });
  } catch (err) {
    return failed(state, form, err);
  }
  redirect(`/manage/${token}`);
}

export async function saveKitchen(token: string, state: FormState, form: FormData): Promise<FormState> {
  try {
    const { id } = await kitchenFor(token);
    const data = { ...readKitchen(form), phone: readPhone(form) };
    const dishes = readDishes(form);
    await db.kitchen.update({ where: { id }, data: { ...data, dishes: { deleteMany: {}, create: dishes } } });
  } catch (err) {
    return failed(state, form, err);
  }
  redirect(`/manage/${token}?saved=1`);
}

const MAX_BYTES = 400_000;

/** Adds one photo. The browser calls it once for each photo, so many photos never make one big upload. */
export async function addPhoto(token: string, form: FormData): Promise<{ error: string }> {
  try {
    const { id } = await kitchenFor(token);
    const file = form.get("photo");
    if (!(file instanceof File) || !file.size) throw new FormError("Please choose a photo.");
    if ((await db.photo.count({ where: { kitchenId: id } })) >= MAX_PHOTOS) {
      throw new FormError(`You can add up to ${MAX_PHOTOS} photos. Delete one to add another.`);
    }
    const data = new Uint8Array(await file.arrayBuffer());
    // The browser shrinks every photo to a small JPEG first. Anything else is refused.
    if (data.length > MAX_BYTES || data[0] !== 0xff || data[1] !== 0xd8 || data[2] !== 0xff) {
      throw new FormError("This photo could not be used. Please try another one.");
    }
    await db.photo.create({ data: { kitchenId: id, data } });
    return { error: "" };
  } catch (err) {
    if (err instanceof FormError) return { error: err.message };
    console.error(err);
    return { error: "The photo could not be saved. Please try again." };
  }
}

export async function setMainPhoto(token: string, photoId: number) {
  const { id } = await kitchenFor(token);
  const own = await db.photo.findFirst({ where: { id: photoId, kitchenId: id }, select: { id: true } });
  if (own) {
    await db.$transaction([
      db.photo.updateMany({ where: { kitchenId: id }, data: { main: false } }),
      db.photo.updateMany({ where: { id: photoId }, data: { main: true } }),
    ]);
  }
  revalidatePath(`/manage/${token}`);
}

export async function deletePhoto(token: string, photoId: number) {
  const { id } = await kitchenFor(token);
  await db.photo.deleteMany({ where: { id: photoId, kitchenId: id } });
  revalidatePath(`/manage/${token}`);
}

// ---------- Payments ----------

type Started = { order: Order } | { error: string };

const started = async (make: () => Promise<Order>): Promise<Started> => {
  try {
    return { order: await make() };
  } catch (err) {
    if (err instanceof FormError) return { error: err.message };
    console.error(err);
    return { error: "Payment could not start. Please try again." };
  }
};

export async function payForListing(token: string) {
  return started(async () => {
    const kitchen = await kitchenFor(token);
    if (kitchen.status !== "UNPAID") throw new FormError("This kitchen is already paid. Please refresh the page.");
    return orderListing(kitchen.id);
  });
}

export async function payForAccess() {
  return started(async () => {
    const user = await getUser();
    if (!user) throw new FormError("Please sign in first.");
    if (await hasAccess()) throw new FormError("You have already paid. Please refresh the page.");
    return orderAccess(user.id);
  });
}

export async function finishPayment(orderId: string, paymentId: string, signature: string) {
  return confirmPayment(String(orderId), String(paymentId), String(signature));
}

// ---------- Customers ----------

export async function signOutUser() {
  await clear("sg_user");
  redirect("/");
}

export async function saveReview(kitchenId: number, slug: string, state: FormState, form: FormData): Promise<FormState> {
  try {
    const user = await getUser();
    if (!user || !(await hasAccess())) throw new FormError("Only customers who have paid can write a review.");
    const rating = Number(form.get("rating"));
    if (![1, 2, 3, 4, 5].includes(rating)) throw new FormError("Please choose a rating.");
    const review = { rating, text: readText(form, "text", "your review", 500) };
    const live = await db.kitchen.findFirst({ where: { id: kitchenId, status: "LIVE" } });
    if (!live) throw new FormError("This kitchen is not listed any more.");
    await db.review.upsert({
      where: { kitchenId_userId: { kitchenId, userId: user.id } },
      create: { ...review, kitchenId, userId: user.id },
      update: review,
    });
  } catch (err) {
    return failed(state, form, err);
  }
  revalidatePath(`/kitchen/${slug}`); // shows the new review without leaving the page
  return { error: "", values: typed(form), tries: state.tries + 1 };
}

// ---------- Admin: every action checks the sign-in itself ----------

export async function login(state: FormState, form: FormData): Promise<FormState> {
  if (!(await signInAdmin(String(form.get("password") ?? "")))) {
    return { error: "Wrong password.", values: {}, tries: state.tries + 1 };
  }
  redirect("/admin");
}

export async function logout() {
  await clear("sg_admin");
  redirect("/");
}

export async function setStatus(id: number, status: Status) {
  await requireAdmin();
  // Only a paid kitchen can go live.
  await db.kitchen.updateMany({ where: status === "LIVE" ? { id, paidUntil: { not: null } } : { id }, data: { status } });
  redirect("/admin");
}

export async function deleteKitchen(id: number) {
  await requireAdmin();
  await db.kitchen.deleteMany({ where: { id } });
  redirect("/admin");
}

export async function deleteReview(id: number) {
  await requireAdmin();
  await db.review.deleteMany({ where: { id } });
  redirect("/admin#reviews");
}

export async function addArea(form: FormData) {
  await requireAdmin();
  const name = text(form, "name", 60);
  const city = text(form, "city", 60);
  const slug = slugify(name);
  const citySlug = slugify(city);
  if (slug && citySlug) await db.area.createMany({ data: [{ name, slug, city, citySlug }], skipDuplicates: true });
  redirect("/admin");
}
