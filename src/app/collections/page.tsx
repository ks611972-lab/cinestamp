import type { Metadata } from "next";
import { getAllCollections } from "@/services/collections";
import { CollectionsClient } from "@/components/CollectionsClient";

export const metadata: Metadata = {
  title: "THE DOOMSDAY ARCHIVE & Collections",
  description:
    "Explore THE DOOMSDAY ARCHIVE — 12 distinct emerald-gothic digital collectible templates across Multiverse Survivor IDs, Final Night Reports, Last Squad Standing posters, and Classified Dossiers.",
};

export const dynamic = "force-dynamic";

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ collection?: string }>;
}) {
  const [collections, params] = await Promise.all([
    getAllCollections(),
    searchParams,
  ]);
  return (
    <CollectionsClient
      collections={collections}
      initialSlug={params.collection}
    />
  );
}
