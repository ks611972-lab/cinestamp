"use client";

import Link from "next/link";
import { ShieldCheck, Lock } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { BRAND } from "@/config/brand";
import { useApp } from "@/context/AppContext";

export function Footer() {
  const { setConsentModalOpen } = useApp();

  return (
    <footer className="border-t border-white/[0.08] bg-[#08090C] text-[#9BA1AD]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-4">
            <BrandLogo />
            <p className="max-w-sm text-sm leading-relaxed text-[#9BA1AD]">
              {BRAND.coreIdea} Personalised digital keepsakes crafted directly in
              your browser — no account required and photos never leave your
              device.
            </p>
            <div className="flex flex-wrap gap-3 text-xs text-[#B6BCC8]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1">
                <Lock className="h-3.5 w-3.5 text-[#64D6C2]" />
                Local Photo Processing
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#F0A93B]" />
                No Login Required
              </span>
            </div>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F4F5F7]">
              Create
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/create?category=survivor-id" className="hover:text-[#F4F5F7] transition">
                  Survivor Identity
                </Link>
              </li>
              <li>
                <Link href="/create?category=movie-night-wrapped" className="hover:text-[#F4F5F7] transition">
                  Movie Night Wrapped
                </Link>
              </li>
              <li>
                <Link href="/create?category=last-squad-standing" className="hover:text-[#F4F5F7] transition">
                  Last Squad Standing
                </Link>
              </li>
              <li>
                <Link href="/create?category=classified-report" className="hover:text-[#F4F5F7] transition">
                  Classified Report
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F4F5F7]">
              Platform
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/collections" className="hover:text-[#F4F5F7] transition">
                  Collections
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="hover:text-[#F4F5F7] transition">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-[#F4F5F7] transition">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#F4F5F7] transition">
                  Contact &amp; Support
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F4F5F7]">
              Legal &amp; Privacy
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/privacy" className="hover:text-[#F4F5F7] transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#F4F5F7] transition">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/refund" className="hover:text-[#F4F5F7] transition">
                  Refund Policy
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setConsentModalOpen(true)}
                  className="hover:text-[#F4F5F7] transition cursor-pointer text-left"
                >
                  Cookie &amp; Ad Preferences
                </button>
              </li>
              <li>
                <Link href="/admin" className="text-xs text-[#6E7585] hover:text-[#9BA1AD] transition">
                  Internal Admin
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/[0.08] pt-6 space-y-2 text-xs leading-relaxed text-[#7A8191]">
          <p>{BRAND.entertainmentDisclaimer}</p>
          <p className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <span>
              © {new Date().getFullYear()} {BRAND.owner.legalName} ·{" "}
              {BRAND.name}. {BRAND.workingNameNote}
            </span>
            <span className="font-mono text-[11px]">{BRAND.taglineUpper}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
