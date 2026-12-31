import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { areaPath, Crumbs, KitchenList, WithAreas } from "@/components/ui";
import { findKitchens, getAreas } from "@/lib/queries";

// Search results are not for Google. The area pages are.
export const metadata: Metadata = { title: "Search home kitchens", robots: { index: false, follow: true } };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Find({ searchParams }: Props) {
  const query = await searchParams;
  const q = String(query.q ?? "").trim().slice(0, 60);
  const areas = await getAreas();
  const area = areas.find((a) => a.slug === query.area);
  if (area && !q) redirect(areaPath(area));
  const kitchens = await findKitchens({ areaId: area?.id, q });
  return (
    <>
      <Crumbs trail={[{ name: "Search", path: "/find" }]} />
      <WithAreas areas={areas} current={area?.id}>
        <h1>
          Home kitchens{area && ` in ${area.name}`}
          {q && ` for "${q}"`} ({kitchens.length})
        </h1>
        <KitchenList
          kitchens={kitchens}
          empty={
            <>
              No kitchen found. Try another dish, or <Link href="/find">see all kitchens</Link>.
            </>
          }
        />
      </WithAreas>
    </>
  );
}
