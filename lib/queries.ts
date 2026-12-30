import "server-only";
import { cache } from "react";
import { db } from "./db";

// cache() means generateMetadata and the page share one database call per visit.

const card = {
  area: true,
  dishes: { where: { available: true }, orderBy: { id: "asc" } },
} as const;

export const getArea = cache((citySlug: string, slug: string) =>
  db.area.findUnique({
    where: { citySlug_slug: { citySlug, slug } },
    include: {
      kitchens: {
        where: { status: "LIVE" },
        orderBy: [{ takingOrders: "desc" }, { updatedAt: "desc" }],
        include: card,
      },
    },
  }),
);

export const getKitchen = cache((slug: string) =>
  db.kitchen.findFirst({
    where: { slug, status: "LIVE" },
    include: { area: true, dishes: { orderBy: [{ available: "desc" }, { id: "asc" }] } },
  }),
);

export const getAreas = cache((citySlug?: string) =>
  db.area.findMany({
    where: { citySlug },
    orderBy: [{ city: "asc" }, { kitchens: { _count: "desc" } }, { name: "asc" }],
    include: { _count: { select: { kitchens: { where: { status: "LIVE" } } } } },
  }),
);

export const getLatest = cache(() =>
  db.kitchen.findMany({
    where: { status: "LIVE", takingOrders: true, dishes: { some: { available: true } } },
    orderBy: { updatedAt: "desc" },
    take: 12,
    include: card,
  }),
);

export type AreaWithCount = Awaited<ReturnType<typeof getAreas>>[number];
export type KitchenCard = Awaited<ReturnType<typeof getLatest>>[number];
