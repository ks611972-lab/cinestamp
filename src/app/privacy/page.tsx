import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy notice for ${BRAND.name}, explaining local photo processing, country-level geolocation, cookies, and analytics.`,
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8 space-y-8 text-sm leading-relaxed text-[#C4C9D4]">
      <header className="space-y-2 border-b border-white/10 pb-6">
        <span className="font-mono text-xs uppercase tracking-widest text-[#F0A93B]">
          Legal · Updated {BRAND.lastPolicyUpdate}
        </span>
        <h1 className="font-display text-3xl font-bold text-[#F4F5F7] sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="text-xs text-[#9BA1AD]">
          Operator: {BRAND.owner.legalName} · Contact: {BRAND.owner.supportEmail}
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#F4F5F7]">1. Privacy-First Summary</h2>
        <p>
          {BRAND.name} is designed so you can create and download personalised
          digital collectibles without registering an account or uploading
          personal photographs to our servers.
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>No compulsory account creation or login.</li>
          <li>No browser GPS or precise location permissions.</li>
          <li>Uploaded photographs are cropped and rendered locally inside your browser and are not transmitted to or permanently stored on our servers.</li>
          <li>Full IP addresses are never stored for ordinary market analytics.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#F4F5F7]">2. Photographs &amp; Artwork Text</h2>
        <p>
          When you select an optional photograph in the editor, your browser
          reads the file locally using the FileReader and HTML5 Canvas APIs. The
          image is never uploaded to our backend. Text you type into a template
          (such as names, city, or taglines) is kept only in your browser tab’s
          temporary <code className="font-mono text-xs">sessionStorage</code> so
          you can switch styles or move between the editor and preview without
          re-typing. Closing the tab clears your session draft.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#F4F5F7]">3. Automatic Country Detection</h2>
        <p>
          To display appropriate regional pricing (INR ₹ for India, USD $
          internationally) and eligible payment methods, our server reads the
          approximate two-letter ISO country header injected by our routing
          layer (such as Cloudflare’s <code className="font-mono text-xs">cf-ipcountry</code>{" "}
          header). We do not request GPS access, do not treat country-level IP
          detection as verified billing information, and do not store your full
          IP address. If you manually choose a different market, we store that
          preference (<code className="font-mono text-xs">IN</code> or{" "}
          <code className="font-mono text-xs">INTL</code>) in a functional
          cookie (<code className="font-mono text-xs">cs_market_pref</code>).
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#F4F5F7]">4. Payments &amp; Entitlements</h2>
        <p>
          If you purchase an optional Premium HD pass (when payment gateways are
          enabled), payment processing is handled by the configured third-party
          payment provider (such as Cashfree or PayPal) or, where explicitly
          enabled, a bank-approved merchant UPI QR workflow. We record order
          IDs, market/currency, amount, provider status, and (for manual UPI QR)
          the transaction reference you submit so we can verify payment and prevent
          duplicates. After verified payment, we issue a signed,{" "}
          <code className="font-mono text-xs">HttpOnly</code> cookie (
          <code className="font-mono text-xs">cs_entitlement</code>) referencing
          your remaining HD export credits. We never store your full card
          number or UPI PIN.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#F4F5F7]">5. Advertising &amp; Cookies</h2>
        <p>
          When display advertising (such as Google AdSense) is approved and
          enabled on this deployment, ads are shown only in designated free-user
          areas after you grant advertising cookie consent. Visitors with active
          premium HD credits do not receive advertising placements during their
          premium experience. You can update your cookie preference anytime from
          the footer link.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#F4F5F7]">6. Privacy-Conscious Analytics</h2>
        <p>
          We record aggregated, anonymous product events (such as category
          selected, style toggled, or download completed) tagged only with a
          daily-salted non-reversible session hash and a two-letter country
          code. We do not log your artwork text or photos in analytics.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#F4F5F7]">7. Contact &amp; Data Requests</h2>
        <p>
          For privacy inquiries or support, contact{" "}
          <strong className="text-[#F4F5F7]">{BRAND.owner.supportEmail}</strong>{" "}
          (Attention: {BRAND.owner.grievanceOfficer}, {BRAND.owner.businessAddress}).
          See our <Link href="/contact" className="text-[#F0A93B] underline">Contact page</Link>.
        </p>
      </section>
    </article>
  );
}
