import type { Metadata } from "next";
import { PreviewClient } from "@/components/PreviewClient";

export const metadata: Metadata = {
  title: "Preview & Export",
  description: "Inspect your final personalised collectible artwork before downloading.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function PreviewPage() {
  return <PreviewClient />;
}
