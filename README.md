# SehriGhar

A free listing site for home-cooked sehri. Families list their dishes, customers find them by area and order on WhatsApp.

Built with Next.js (App Router), TypeScript, Prisma and PostgreSQL.

## Run it on your computer

You need Node 22 and a PostgreSQL database.

```bash
npm install
cp .env.example .env     # then fill in every value
npx prisma generate
npm run db:push          # creates the tables
npm run db:seed          # adds the Bangalore areas
npm run dev
```

Open http://localhost:3000. The admin page is at `/admin`.

## Deploy on Vercel

1. Create a PostgreSQL database (Neon or Supabase) and copy its pooled connection string.
2. Import this repo in Vercel and add every variable from `.env.example`. Set `NEXT_PUBLIC_SITE_URL` to your real domain.
3. From your computer, with `DATABASE_URL` in `.env` set to the same database, run `npm run db:push` and `npm run db:seed`.
4. Deploy. Then add the site in Google Search Console and submit `https://your-domain/sitemap.xml`.

## How it works

| Page | What it does |
| --- | --- |
| `/` | Kitchens taking orders, and all areas |
| `/bangalore`, `/bangalore/rt-nagar` | City and area pages, the main pages for Google |
| `/kitchen/[slug]` | A kitchen's full menu |
| `/order/[slug]` | Opens WhatsApp with a ready message |
| `/list` | A family lists its kitchen, free |
| `/manage/[token]` | The family's private page to add and change dishes |
| `/fssai`, `/fssai/hi`, `/fssai/ur` | How to get an FSSAI number. The text is in `lib/fssai.ts` |
| `/admin` | Approve, hide or delete kitchens, and add areas |

- A new kitchen is hidden until an admin approves it, and it can't be approved without an FSSAI number.
- Families have no password. Their private `/manage` link is the key. If they lose it, open the kitchen from `/admin` and send it again.
- The WhatsApp number is never in the page. It appears only when someone taps the order button.

## What is done for SEO

- Every page is sent from the server as full HTML, with its own title, description and canonical link.
- Structured data: breadcrumbs, the list of kitchens in an area, and each kitchen's menu with prices.
- `/sitemap.xml` updates itself. Areas with no kitchens are left out and marked `noindex` until they have food.
- Each kitchen has its own share picture for WhatsApp.
