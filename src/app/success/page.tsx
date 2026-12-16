import type { Metadata } from "next";
import { SuccessClient } from "@/components/SuccessClient";

export const metadata: Metadata = {
  title: "Your Memory Is Ready",
  description: "Download and share your personalised CineStamp digital collectible.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string }>;
}) {
  const params = await searchParams;
  return <SuccessClient tierParam={params.tier} />;
}
