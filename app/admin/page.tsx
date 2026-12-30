import type { Metadata } from "next";
import { addArea, deleteKitchen, logout, setStatus } from "@/app/actions";
import { Submit } from "@/components/forms";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { HANDOVER } from "@/lib/text";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const GROUPS = [
  ["PENDING", "Waiting for approval"],
  ["LIVE", "Live"],
  ["HIDDEN", "Hidden"],
] as const;

export default async function Admin() {
  await requireAdmin();
  const kitchens = await db.kitchen.findMany({
    orderBy: { createdAt: "desc" },
    include: { area: true, dishes: { orderBy: { id: "asc" } } },
  });
  return (
    <div className="wrap page">
      <div className="line">
        <h1>Admin</h1>
        <form action={logout}>
          <Submit className="btn plain">Sign out</Submit>
        </form>
      </div>
      {GROUPS.map(([status, title]) => {
        const group = kitchens.filter((k) => k.status === status);
        return (
          <section key={status}>
            <h2>
              {title} ({group.length})
            </h2>
            <ul className="edit">
              {group.map((k) => (
                <li key={k.id}>
                  <p>
                    <strong>{k.name}</strong>, {k.area.name}, {k.area.city}
                  </p>
                  <p>
                    <a href={`https://wa.me/91${k.phone}`} target="_blank" rel="noopener noreferrer">
                      {k.phone}
                    </a>
                    , {HANDOVER[k.handover].toLowerCase()}
                  </p>
                  <p className={k.fssai ? "open" : "shut"}>{k.fssai ? `FSSAI ${k.fssai}` : "No FSSAI number yet"}</p>
                  <p>{k.dishes.map((d) => `${d.name} ₹${d.price}`).join(", ") || "No dishes"}</p>
                  {k.about && <p>{k.about}</p>}
                  <div className="row">
                    {status !== "LIVE" && k.fssai && (
                      <form action={setStatus.bind(null, k.id, "LIVE")}>
                        <Submit>{status === "PENDING" ? "Approve" : "Show again"}</Submit>
                      </form>
                    )}
                    {status === "LIVE" && (
                      <form action={setStatus.bind(null, k.id, "HIDDEN")}>
                        <Submit className="btn stop">Hide</Submit>
                      </form>
                    )}
                    <a className="btn plain" href={`/manage/${k.editToken}`}>
                      Edit
                    </a>
                    <details>
                      <summary className="btn plain">Delete</summary>
                      <form action={deleteKitchen.bind(null, k.id)}>
                        <Submit className="btn stop">Delete {k.name} for ever</Submit>
                      </form>
                    </details>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <section className="box">
        <h2>Add an area</h2>
        <form action={addArea} className="form">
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
    </div>
  );
}
