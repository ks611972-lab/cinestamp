import { getAllCollections } from "@/services/collections";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const collections = await getAllCollections();
  return <HomeClient collections={collections} />;
}
