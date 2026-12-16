"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center space-y-5">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#B59A62]/45 bg-[#123D2B]/40 text-[#D8BE82]">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <div className="space-y-2">
        <h1 className="font-display text-2xl font-bold text-[#F4F5F7]">
          Something went wrong
        </h1>
        <p className="text-sm text-[#9BA1AD]">
          We hit a temporary glitch loading this page. Your browser drafts and
          uploaded photos stay on your device.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-2 rounded-full bg-[#F0A93B] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0B0C10] cursor-pointer hover:brightness-110"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Try Again
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-[#F4F5F7] hover:bg-white/10"
        >
          <Home className="h-3.5 w-3.5" />
          Return Home
        </Link>
      </div>
    </div>
  );
}
