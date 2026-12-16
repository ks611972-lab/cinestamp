import type { Metadata } from "next";
import { Mail, MapPin, ShieldCheck, Megaphone } from "lucide-react";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "Contact & Support",
  description: `Support, privacy, and sponsorship partnership contacts for ${BRAND.name}.`,
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8 space-y-8">
      <header className="space-y-2 border-b border-white/10 pb-6">
        <span className="font-mono text-xs uppercase tracking-widest text-[#F0A93B]">
          Support &amp; Partnerships
        </span>
        <h1 className="font-display text-3xl font-bold text-[#F4F5F7] sm:text-4xl">
          Contact {BRAND.name}
        </h1>
        <p className="text-sm text-[#9BA1AD]">
          Owner details below are read from configurable environment variables so
          no placeholder registration or address is misrepresented.
        </p>
      </header>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#12141A] p-6 space-y-2">
          <Mail className="h-5 w-5 text-[#F0A93B]" />
          <h2 className="text-base font-bold text-[#F4F5F7]">Customer Support</h2>
          <p className="text-xs text-[#9BA1AD]">
            For download questions, order verification, or refund requests,
            include your order ID if applicable.
          </p>
          <p className="pt-1 font-mono text-xs text-[#FCD385] break-all">
            {BRAND.owner.supportEmail}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#12141A] p-6 space-y-2">
          <Megaphone className="h-5 w-5 text-[#64D6C2]" />
          <h2 className="text-base font-bold text-[#F4F5F7]">
            Sponsored Collections
          </h2>
          <p className="text-xs text-[#9BA1AD]">
            Local cinemas, student communities, event organisers, and brands
            interested in co-presenting an upcoming collection.
          </p>
          <p className="pt-1 font-mono text-xs text-[#FCD385] break-all">
            {BRAND.owner.supportEmail}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#12141A] p-6 space-y-2">
          <ShieldCheck className="h-5 w-5 text-[#F0A93B]" />
          <h2 className="text-base font-bold text-[#F4F5F7]">
            Privacy &amp; Grievance Contact
          </h2>
          <p className="text-xs text-[#C4C9D4]">{BRAND.owner.grievanceOfficer}</p>
          <p className="text-xs text-[#9BA1AD]">{BRAND.owner.legalName}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#12141A] p-6 space-y-2">
          <MapPin className="h-5 w-5 text-[#FF6D70]" />
          <h2 className="text-base font-bold text-[#F4F5F7]">Operator Address</h2>
          <p className="text-xs text-[#C4C9D4]">{BRAND.owner.businessAddress}</p>
          <p className="text-xs text-[#9BA1AD]">
            Jurisdiction: {BRAND.owner.jurisdiction}
          </p>
        </div>
      </div>

      <p className="rounded-2xl border border-white/8 bg-white/[0.025] p-4 text-xs leading-relaxed text-[#9BA1AD]">
        {BRAND.entertainmentDisclaimer}
      </p>
    </div>
  );
}
