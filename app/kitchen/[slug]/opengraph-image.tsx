import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { getKitchen } from "@/lib/queries";
import { SITE_NAME } from "@/lib/site";

// The picture people see when a kitchen's link is shared on WhatsApp.
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Kitchen name, area and dishes";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const k = await getKitchen((await params).slug);
  if (!k) notFound();
  const dishes = k.dishes.filter((d) => d.available).slice(0, 3);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#1B1E4B", color: "#fff", padding: 64 }}>
        <div style={{ fontSize: 34, color: "#FFC36B" }}>{`${SITE_NAME}: home-cooked sehri`}</div>
        <div style={{ fontSize: 76, marginTop: 20, lineHeight: 1.1 }}>{k.name}</div>
        <div style={{ fontSize: 38, marginTop: 14, color: "#DADCF2" }}>{`${k.area.name}, ${k.area.city}`}</div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: "auto" }}>
          {dishes.map((d) => (
            <div key={d.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 42, paddingTop: 12 }}>
              <div>{d.name}</div>
              <div style={{ color: "#FFC36B" }}>{`Rs ${d.price}`}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
