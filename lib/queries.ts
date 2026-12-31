import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "./db";
import { kmBetween, readPoint } from "./text";

// Phone numbers and exact places never leave this file through a list. Only
// getContact() returns them, and only the kitchen page calls it, after hasAccess().

const live = () => ({ status: "LIVE", paidUntil: { gt: new Date() } }) satisfies Prisma.KitchenWhereInput;

/** The main photo first, then the oldest. */
export const photoOrder = [{ main: "desc" }, { id: "asc" }] satisfies Prisma.PhotoOrderByWithRelationInput[];

const card = {
  id: true,
  slug: true,
  name: true,
  food: true,
  handover: true,
  timing: true,
  lat: true,
  lng: true,
  area: true,
  photos: { orderBy: photoOrder, select: { id: true } },
  dishes: { orderBy: { id: "asc" }, select: { id: true, name: true, price: true } },
  reviews: { select: { rating: true } },
} satisfies Prisma.KitchenSelect;

type Row = Prisma.KitchenGetPayload<{ select: typeof card }>;

/** The customer's own place, saved by the "near me" button. It stays in their browser's cookie. */
export const getNear = cache(async () => {
  const [lat, lng] = ((await cookies()).get("near")?.value ?? "").split("_");
  return readPoint(lat || NaN, lng || NaN);
});

async function toCard({ lat, lng, reviews, ...k }: Row) {
  const near = await getNear();
  return {
    ...k,
    km: near && lat !== null && lng !== null ? kmBetween(near, { lat, lng }) : null,
    reviews: reviews.length,
    rating: reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0,
  };
}

export type KitchenCard = Awaited<ReturnType<typeof toCard>>;

export async function findKitchens({ areaId, q, take }: { areaId?: number; q?: string; take?: number }) {
  const has = { contains: q, mode: "insensitive" } as const;
  const near = await getNear();
  const rows = await db.kitchen.findMany({
    where: { ...live(), areaId, OR: q ? [{ name: has }, { dishes: { some: { name: has } } }] : undefined },
    orderBy: { createdAt: "desc" },
    select: card,
    take: near ? undefined : take, // the nearest can be anywhere in the list, so sort first and cut after
  });
  const cards = await Promise.all(rows.map(toCard));
  if (near) cards.sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity));
  return cards.slice(0, take);
}

export const getKitchen = cache(async (slug: string) => {
  const row = await db.kitchen.findFirst({ where: { slug, ...live() }, select: card });
  return row && toCard(row);
});

export const getContact = (id: number) =>
  db.kitchen.findUniqueOrThrow({
    where: { id },
    select: { ownerName: true, phone: true, lat: true, lng: true, showLocation: true },
  });

export const getReviews = (kitchenId: number) =>
  db.review.findMany({
    where: { kitchenId },
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true } } },
  });

export const getAreas = cache(() =>
  db.area.findMany({
    orderBy: [{ city: "asc" }, { name: "asc" }],
    include: { _count: { select: { kitchens: { where: live() } } } },
  }),
);

export type AreaWithCount = Awaited<ReturnType<typeof getAreas>>[number];

/** For the sitemap. */
export const getLiveSlugs = () =>
  db.kitchen.findMany({
    where: live(),
    orderBy: { updatedAt: "desc" },
    select: { slug: true, updatedAt: true, area: { select: { slug: true, citySlug: true } } },
  });
