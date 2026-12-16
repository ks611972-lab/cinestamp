import type { Metadata } from "next";
import { CheckoutClient } from "@/components/CheckoutClient";

export const metadata: Metadata = {
  title: "Premium Checkout",
  description: "Upgrade to watermark-free HD CineStamp digital collectibles.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{
    plan?: string;
    order_id?: string;
    cancelled?: string;
  }>;
}) {
  const params = await searchParams;
  return (
    <CheckoutClient
      initialPlan={params.plan}
      returnOrderId={params.order_id}
      cancelled={params.cancelled === "1"}
    />
  );
}
