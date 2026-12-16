import type { Metadata } from "next";
import { EditorClient } from "@/components/EditorClient";

export const metadata: Metadata = {
  title: "Personalisation Studio",
  description:
    "Customise your personalised CineStamp digital collectible with live preview, local photo cropping, and instant style switching.",
};

export const dynamic = "force-dynamic";

export default async function CreatePage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    style?: string;
    collection?: string;
    template?: string;
  }>;
}) {
  const params = await searchParams;
  return (
    <EditorClient
      initialCategory={params.category}
      initialStyle={params.style}
      initialCollectionSlug={params.collection}
      initialTemplateId={params.template}
    />
  );
}
