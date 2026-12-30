"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import type { Status } from "@/generated/prisma/client";
import { requireAdmin, signIn, signOut } from "@/lib/admin";
import { db } from "@/lib/db";
import { FormError, readDish, readFssai, readKitchen, readText, typed, type FormState } from "@/lib/form";
import { cleanPhone, slugify } from "@/lib/text";

function failed(state: FormState, form: FormData, err: unknown): FormState {
  const known = err instanceof FormError;
  if (!known) console.error(err);
  return {
    error: known ? err.message : "Something went wrong. Please try again.",
    values: typed(form),
    tries: state.tries + 1,
  };
}

// ---------- Families: the token in their private link is the permission ----------

async function kitchenFor(token: string) {
  const kitchen = await db.kitchen.findUnique({ where: { editToken: token } });
  if (!kitchen) throw new FormError("This link does not work any more.");
  return kitchen;
}

/** Marks the kitchen as changed, so it moves up the lists and the sitemap date is right. */
const touch = (id: number) => db.kitchen.update({ where: { id }, data: { updatedAt: new Date() } });

export async function createListing(state: FormState, form: FormData): Promise<FormState> {
  let token = "";
  try {
    if (form.get("website")) throw new FormError("Please try again."); // hidden field, only bots fill it
    const name = readText(form, "name", "your kitchen name", 50);
    const phone = cleanPhone(String(form.get("phone") ?? ""));
    if (!phone) throw new FormError("Please enter a 10-digit WhatsApp number.");
    const area = await db.area.findUnique({ where: { id: Number(form.get("areaId")) || 0 } });
    if (!area) throw new FormError("Please choose your area.");
    const kitchen = readKitchen(form);
    const fssai = readFssai(form);
    const dish = readDish(form);
    if (await db.kitchen.findUnique({ where: { phone } })) {
      throw new FormError("This number is already listed. Use the private link you got when you joined to change your food.");
    }

    const base = `${slugify(name) || "kitchen"}-${area.slug}`;
    const taken = await db.kitchen.findUnique({ where: { slug: base } });
    token = randomBytes(24).toString("base64url");
    await db.kitchen.create({
      data: {
        ...kitchen,
        name,
        phone,
        fssai,
        slug: taken ? `${base}-${randomBytes(3).toString("hex")}` : base,
        areaId: area.id,
        editToken: token,
        dishes: { create: dish },
      },
    });
  } catch (err) {
    return failed(state, form, err);
  }
  redirect(`/manage/${token}?done=joined`);
}

export async function saveKitchen(token: string, state: FormState, form: FormData): Promise<FormState> {
  try {
    const kitchen = await kitchenFor(token);
    // Once an FSSAI number is saved, only an admin can change it.
    const fssai = kitchen.fssai ?? readFssai(form);
    await db.kitchen.update({ where: { id: kitchen.id }, data: { ...readKitchen(form), fssai } });
  } catch (err) {
    return failed(state, form, err);
  }
  redirect(`/manage/${token}?done=saved`);
}

/** Adds a dish, or changes one when dishId is given. */
export async function saveDish(token: string, dishId: number | null, state: FormState, form: FormData): Promise<FormState> {
  try {
    const kitchen = await kitchenFor(token);
    const data = readDish(form);
    if (dishId === null) await db.dish.create({ data: { ...data, kitchenId: kitchen.id } });
    // kitchenId in the filter stops one family from changing another family's dish.
    else await db.dish.updateMany({ where: { id: dishId, kitchenId: kitchen.id }, data });
    await touch(kitchen.id);
  } catch (err) {
    return failed(state, form, err);
  }
  redirect(`/manage/${token}?done=saved`);
}

export async function setDishAvailable(token: string, dishId: number, available: boolean) {
  const kitchen = await kitchenFor(token);
  await db.dish.updateMany({ where: { id: dishId, kitchenId: kitchen.id }, data: { available } });
  await touch(kitchen.id);
  redirect(`/manage/${token}`);
}

export async function deleteDish(token: string, dishId: number) {
  const kitchen = await kitchenFor(token);
  await db.dish.deleteMany({ where: { id: dishId, kitchenId: kitchen.id } });
  redirect(`/manage/${token}`);
}

export async function setTakingOrders(token: string, takingOrders: boolean) {
  await db.kitchen.updateMany({ where: { editToken: token }, data: { takingOrders } });
  redirect(`/manage/${token}`);
}

// ---------- Admin: every action checks the sign-in itself ----------

export async function login(state: FormState, form: FormData): Promise<FormState> {
  if (!(await signIn(String(form.get("password") ?? "")))) {
    return { error: "Wrong password.", values: {}, tries: state.tries + 1 };
  }
  redirect("/admin");
}

export async function logout() {
  await signOut();
  redirect("/");
}

export async function setStatus(id: number, status: Status) {
  await requireAdmin();
  // A kitchen can't go live without an FSSAI number.
  await db.kitchen.updateMany({
    where: status === "LIVE" ? { id, fssai: { not: null } } : { id },
    data: { status },
  });
  redirect("/admin");
}

export async function deleteKitchen(id: number) {
  await requireAdmin();
  await db.kitchen.deleteMany({ where: { id } });
  redirect("/admin");
}

export async function addArea(form: FormData) {
  await requireAdmin();
  const name = readText(form, "name", "the area", 60);
  const city = readText(form, "city", "the city", 60);
  const slug = slugify(name);
  const citySlug = slugify(city);
  if (slug && citySlug) {
    await db.area.createMany({ data: [{ name, slug, city, citySlug }], skipDuplicates: true });
  }
  redirect("/admin");
}
