import type { Metadata } from "next";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms governing use of ${BRAND.name} digital collectibles platform.`,
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8 space-y-8 text-sm leading-relaxed text-[#C4C9D4]">
      <header className="space-y-2 border-b border-white/10 pb-6">
        <span className="font-mono text-xs uppercase tracking-widest text-[#F0A93B]">
          Legal · Updated {BRAND.lastPolicyUpdate}
        </span>
        <h1 className="font-display text-3xl font-bold text-[#F4F5F7] sm:text-4xl">
          Terms of Service
        </h1>
        <p className="text-xs text-[#9BA1AD]">
          Operator: {BRAND.owner.legalName} · Jurisdiction: {BRAND.owner.jurisdiction}
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#F4F5F7]">1. Entertainment &amp; Non-Affiliation</h2>
        <p>{BRAND.entertainmentDisclaimer}</p>
        <p>
          All “Survivor Identity” cards, “Classified Incident Reports”, “Movie
          Night Wrapped” statistics, and “Last Squad Standing” posters generated
          on {BRAND.name} are fictional, decorative, entertainment keepsakes.
          They must never be used, altered, or presented as official government
          identification, workplace credentials, security clearances, or valid
          cinema/event admission tickets.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#F4F5F7]">2. User-Supplied Content</h2>
        <p>
          You are solely responsible for the text and photographs you supply
          while creating a collectible. Do not upload images you do not have
          permission to use, copyrighted movie posters/stills, or unlawful,
          defamatory, harassing, or infringing content.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#F4F5F7]">3. Free &amp; Premium Editions</h2>
        <p>
          {BRAND.name} provides a Free Standard 1080 × 1350 PNG download bearing
          a discreet attribution badge. Optional one-time Premium passes (Single
          HD or Collector Pack of 3 HD exports) unlock watermark-free 2160 ×
          2700 exports after server-side payment verification. Prices are
          configurable and displayed in your active region’s currency prior to
          payment. Attempting to bypass payment verification or forge
          entitlement tokens is prohibited.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#F4F5F7]">4. Provisional Brand &amp; Sponsored Collections</h2>
        <p>
          {BRAND.workingNameNote} Future themed collections may include clearly
          labelled sponsorships (“Presented by [Brand]”). Sponsorship indicates
          a co-presented collection only and does not alter our privacy
          commitments regarding locally processed photos.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#F4F5F7]">5. Disclaimer of Warranties</h2>
        <p>
          The platform is provided “as is” without warranties of uninterrupted
          availability. We are not responsible for browser storage loss if you
          clear cookies or close your session before saving your exported PNG or
          retaining your order confirmation ID.
        </p>
      </section>
    </article>
  );
}
