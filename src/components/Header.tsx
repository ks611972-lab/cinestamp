"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Crown, ArrowRight } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { MarketSelector } from "./MarketSelector";
import { useApp } from "@/context/AppContext";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/collections", label: "Collections" },
  { href: "/create", label: "Create" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

export function Header() {
  const pathname = usePathname();
  const { entitlement } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0B0C10]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F0A93B] rounded-lg"
        >
          <BrandLogo />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href !== "/#pricing" &&
              link.href !== "/#faq" &&
              pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-medium transition whitespace-nowrap",
                  active
                    ? "text-[#F0A93B]"
                    : "text-[#B6BCC8] hover:text-[#F4F5F7]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {entitlement.active && entitlement.remainingCredits > 0 && (
            <Link
              href="/preview"
              title="Active premium HD export credits"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#F0A93B]/50 bg-[#F0A93B]/15 px-3 py-1 text-xs font-semibold text-[#FCD385] whitespace-nowrap"
            >
              <Crown className="h-3.5 w-3.5" />
              <span>
                {entitlement.remainingCredits} HD{" "}
                {entitlement.remainingCredits === 1 ? "Credit" : "Credits"}
              </span>
            </Link>
          )}

          <MarketSelector />

          <Link
            href="/create"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#F0A93B] to-[#D4881F] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#0B0C10] shadow-[0_0_24px_rgba(240,169,59,0.28)] transition hover:brightness-110 whitespace-nowrap"
          >
            <span>Create Now</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/5 text-[#F4F5F7] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/8 bg-[#0E1016] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#E2E5EC] hover:bg-white/5"
              >
                {link.label}
              </Link>
            ))}
            {entitlement.active && entitlement.remainingCredits > 0 && (
              <Link
                href="/preview"
                onClick={() => setMobileOpen(false)}
                className="mt-1 inline-flex items-center gap-2 rounded-xl border border-[#F0A93B]/40 bg-[#F0A93B]/10 px-3 py-2 text-xs font-semibold text-[#FCD385]"
              >
                <Crown className="h-4 w-4" />
                {entitlement.remainingCredits} HD export credits active
              </Link>
            )}
            <Link
              href="/create"
              onClick={() => setMobileOpen(false)}
              className="mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F0A93B] to-[#D4881F] px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#0B0C10]"
            >
              Create Your Collectible
              <ArrowRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
