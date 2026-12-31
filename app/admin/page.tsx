import type { Metadata } from "next";
import { addArea, deleteKitchen, deleteReview, logout, setStatus } from "@/app/actions";
import { Submit } from "@/components/client";
import { db } from "@/lib/db";
import { photoOrder } from "@/lib/queries";
import { requireAdmin } from "@/lib/session";
import { FOOD, HANDOVER } from "@/lib/text";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const GROUPS = [
  ["PENDING", "Paid, waiting for approval"],
  ["LIVE", "Listed"],
  ["HIDDEN", "Hidden"],
  ["UNPAID", "Not paid"],
] as const;

export default async function Admin() {
  await requireAdmin();
  const [kitchens, paid, reviews] = await Promise.all([
    db.kitchen.findMany({
      orderBy: { createdAt: "desc" },
      include: { area: true, dishes: { orderBy: { id: "asc" } }, photos: { orderBy: photoOrder, select: { id: true } }, payments: { where: { paidAt: { not: null } } } },
    }),
    db.payment.groupBy({ by: ["kind"], where: { paidAt: { not: null } }, _count: true, _sum: { rupees: true } }),
    db.review.findMany({ orderBy: { createdAt: "desc" }, take: 50, include: { user: true, kitchen: { select: { name: true } } } }),
  ]);
  const sum = (kind: string) => paid.find((p) => p.kind === kind);
  return (
    <>
      <form action={logout} className="right">
        <Submit className="btn o">Sign out</Submit>
      </form>
      <h1>Admin</h1>
      <table>
        <thead>
          <tr>
            <th scope="col">Payments</th>
            <th scope="col" className="r">
              Number
            </th>
            <th scope="col" className="r">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {[
            ["LISTING", "Families"],
            ["ACCESS", "Customers"],
          ].map(([kind, label]) => (
            <tr key={kind}>
              <td>{label}</td>
              <td className="r">{sum(kind)?._count ?? 0}</td>
              <td className="r">₹{sum(kind)?._sum.rupees ?? 0}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {GROUPS.map(([status, title]) => {
        const group = kitchens.filter((k) => k.status === status);
        return (
          <section className="box" key={status}>
            <h2>
              {title} ({group.length})
            </h2>
            <ul className="in entries">
              {group.map((k) => (
                <li key={k.id}>
                  <p>
                    <b>{k.name}</b>, {k.area.name}, {k.area.city}
                  </p>
                  <p>
                    {k.ownerName}, <a href={`tel:+91${k.phone}`}>{k.phone}</a>
                    {k.lat !== null && (
                      <>
                        ,{" "}
                        <a href={`https://www.google.com/maps/search/?api=1&query=${k.lat},${k.lng}`} target="_blank" rel="noopener noreferrer">
                          map
                        </a>
                      </>
                    )}
                  </p>
                  <p>{k.dishes.map((d) => `${d.name} ₹${d.price}`).join(", ")}</p>
                  <p className="g">
                    {FOOD[k.food]} | {HANDOVER[k.handover]} {k.timing && `| ${k.timing}`}
                  </p>
                  {k.photos.length > 0 && (
                    <p className="btns">
                      {k.photos.map((p, i) => (
                        <a key={p.id} href={`/photo/${p.id}?key=${k.editToken}`} target="_blank" rel="noopener noreferrer">
                          <img className="pic" src={`/photo/${p.id}?key=${k.editToken}`} alt={`${k.name}, photo ${i + 1}`} loading="lazy" />
                        </a>
                      ))}
                    </p>
                  )}
                  {k.payments.map((p) => (
                    <p className="g" key={p.id}>
                      Paid ₹{p.rupees}, Razorpay {p.paymentId}
                    </p>
                  ))}
                  <div className="btns">
                    {(status === "PENDING" || (status === "HIDDEN" && k.paidUntil)) && (
                      <form action={setStatus.bind(null, k.id, "LIVE")}>
                        <Submit>{status === "PENDING" ? "Approve" : "Show again"}</Submit>
                      </form>
                    )}
                    {(status === "LIVE" || status === "PENDING") && (
                      <form action={setStatus.bind(null, k.id, "HIDDEN")}>
                        <Submit className="btn o">{status === "LIVE" ? "Hide" : "Don't list"}</Submit>
                      </form>
                    )}
                    <a className="btn o" href={`/manage/${k.editToken}`}>
                      Edit
                    </a>
                    <details>
                      <summary className="btn o">Delete</summary>
                      <form action={deleteKitchen.bind(null, k.id)}>
                        <Submit className="btn no">Delete {k.name} for ever</Submit>
                      </form>
                    </details>
                  </div>
                </li>
              ))}
              {!group.length && <li>None</li>}
            </ul>
          </section>
        );
      })}

      <section className="box" id="reviews">
        <h2>Latest reviews</h2>
        <ul className="in entries">
          {reviews.map((r) => (
            <li key={r.id}>
              <p>
                <b>{r.kitchen.name}</b>: {r.rating} out of 5, by {r.user.name} ({r.user.email})
              </p>
              <p>{r.text}</p>
              <form action={deleteReview.bind(null, r.id)}>
                <Submit className="btn o">Delete review</Submit>
              </form>
            </li>
          ))}
          {!reviews.length && <li>None</li>}
        </ul>
      </section>

      <section className="box">
        <h2>Add an area</h2>
        <form action={addArea} className="in f">
          <div className="field">
            <label htmlFor="name">Area</label>
            <input id="name" name="name" required minLength={2} maxLength={60} />
          </div>
          <div className="field">
            <label htmlFor="city">City</label>
            <input id="city" name="city" required minLength={2} maxLength={60} defaultValue="Bangalore" />
          </div>
          <Submit>Add area</Submit>
        </form>
      </section>
    </>
  );
}
