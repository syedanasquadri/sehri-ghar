import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// In development Next.js reloads this file on every change. Keeping the client
// on globalThis stops it from opening a new set of connections each time.
const store = globalThis as unknown as { db?: PrismaClient };

export const db =
  store.db ??
  new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

if (process.env.NODE_ENV !== "production") store.db = db;
