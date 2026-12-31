# SehriGhar

A plain directory of home kitchens. Families pay ₹299 to be listed. Customers pay ₹199 to see phone numbers, then call or WhatsApp the family.

Built with Next.js (App Router), TypeScript, Prisma and PostgreSQL. Payments by Razorpay, customer sign-in by Google.

## Run it on your computer

You need Node 22 and a PostgreSQL database (Neon and Supabase have free ones).

```bash
npm install
cp .env.example .env     # then fill in every value
npx prisma generate
npm run db:push          # creates the tables
npm run db:seed          # adds the Bangalore areas
npm run dev
```

Open http://localhost:3000. The admin page is at `/admin`.

## Google sign-in

1. In [Google Cloud Console](https://console.cloud.google.com/), make a project and set up the consent screen. Ask only for name and email.
2. Create an OAuth client of type "Web application" with these redirect addresses:
   - `http://localhost:3000/auth/google/callback`
   - `https://your-domain/auth/google/callback`
3. Put the client ID and secret in `.env`.
4. Before launch, change the app from "Testing" to "In production".

## Razorpay

1. Use the Test Mode keys first (they start with `rzp_test_`).
2. In the dashboard, set Payment Capture to **automatic**. Payments that are not captured are sent back to the customer.
3. Add a webhook to `https://your-domain/api/razorpay` for the event `payment.captured`. Put its secret in `RAZORPAY_WEBHOOK_SECRET`.
4. Swap in the live keys when Razorpay approves the account.

## Put it online

The code is not tied to one host. On Netlify, import this repo, add every variable from `.env.example`, and set `NEXT_PUBLIC_SITE_URL` to the real address. Then, from your computer, run `npm run db:push` and `npm run db:seed` against the same database. After that, submit `https://your-domain/sitemap.xml` in Google Search Console.

## Pages

| Page | What it does |
| --- | --- |
| `/`, `/find` | Search by area, dish or distance |
| `/bangalore/rt-nagar` | One page for each area, made for Google |
| `/kitchen/[slug]` | Menu and reviews, and contact details for customers who have paid |
| `/pay` | Google sign-in and the ₹199 payment |
| `/list` | A family fills in its details |
| `/manage/[token]` | The family's private page: pay ₹299, add up to 10 photos, change the menu |
| `/admin` | Approve, hide or delete kitchens, delete reviews, add areas, see totals |

## Rules worth knowing

- **Prices** and the season's end date are in `lib/site.ts`. The date can also be set with `NEXT_PUBLIC_SEASON_END`.
- **Phone numbers and exact places** come only from `getContact()` in `lib/queries.ts`. Call it only after `hasAccess()`.
- **Payments** are marked as paid in one place, `markPaid()` in `lib/payments.ts`, and only after Razorpay's signature is checked. The browser and the webhook can both report the same payment safely.
- **Photos** are shrunk in the browser and kept in the database, up to 10 for each kitchen (`MAX_PHOTOS` in `lib/site.ts`). At about 100 to 200 KB each, a full kitchen can take up to 2 MB, so watch the size on a free database.
- **Distances** are rounded, so nobody can use them to find a home.
- **Families** have no password. Their `/manage` link is the key. If they lose it, open the kitchen from `/admin` and send the link again.
