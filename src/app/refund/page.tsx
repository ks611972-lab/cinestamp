import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: `Refund and cancellation policy for ${BRAND.name} digital collectible passes.`,
};

export default function RefundPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8 space-y-8 text-sm leading-relaxed text-[#C4C9D4]">
      <header className="space-y-2 border-b border-white/10 pb-6">
        <span className="font-mono text-xs uppercase tracking-widest text-[#F0A93B]">
          Legal · Updated {BRAND.lastPolicyUpdate}
        </span>
        <h1 className="font-display text-3xl font-bold text-[#F4F5F7] sm:text-4xl">
          Refund &amp; Cancellation Policy
        </h1>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#F4F5F7]">1. Preview Before You Pay</h2>
        <p>
          On {BRAND.name}, you can customise, preview the exact final artwork,
          and even download a Free Standard 1080 × 1350 PNG before deciding to
          purchase an optional Premium HD pass. Because Premium HD passes unlock
          instant digital downloads, redeemed export credits are generally
          non-refundable once delivered.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#F4F5F7]">2. Eligible Refund Cases</h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Duplicate charge:</strong> You were charged more than once
            for the same intended purchase.
          </li>
          <li>
            <strong>Failed delivery / unused credits:</strong> Your payment was
            successfully debited, yet no premium entitlement was issued or a
            verified technical defect prevented you from downloading the HD file.
          </li>
          <li>
            <strong>Unverified manual UPI QR transfer:</strong> If you paid via
            an enabled merchant QR and the order was declined or cancelled,
            verified duplicate/excess funds will be refunded to the source
            account once confirmed.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#F4F5F7]">3. How to Request a Refund</h2>
        <p>
          Email{" "}
          <strong className="text-[#F4F5F7]">{BRAND.owner.supportEmail}</strong>{" "}
          within 7 days of the transaction with your order ID (e.g.{" "}
          <code className="font-mono text-xs">csord_...</code>), payment date,
          and payment provider reference/UTR. Approved refunds are processed back
          to the original payment method within 5–10 business days depending on
          your bank or payment provider.
        </p>
        <p>
          Need help? Visit our{" "}
          <Link href="/contact" className="text-[#F0A93B] underline">
            Contact &amp; Support page
          </Link>
          .
        </p>
      </section>
    </article>
  );
}
