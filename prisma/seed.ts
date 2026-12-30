// Adds the starting areas. Safe to run again: existing areas are left alone.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { slugify } from "../lib/text";

const CITY = "Bangalore";
const AREAS = [
  "RT Nagar",
  "Shivajinagar",
  "Frazer Town",
  "HBR Layout",
  "Hebbal",
  "Yelahanka",
  "BTM Layout",
  "Jayanagar",
  "Koramangala",
  "HSR Layout",
  "Electronic City",
  "Whitefield",
  "Marathahalli",
];

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  const { count } = await db.area.createMany({
    data: AREAS.map((name) => ({ name, slug: slugify(name), city: CITY, citySlug: slugify(CITY) })),
    skipDuplicates: true,
  });
  console.log(`${count} areas added`);
}

main().finally(() => db.$disconnect());
