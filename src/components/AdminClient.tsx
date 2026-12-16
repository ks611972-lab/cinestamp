"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Lock,
  LogOut,
  RefreshCw,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  BarChart3,
  Globe,
  CreditCard,
  Layers,
} from "lucide-react";
import { formatMoney } from "@/config/markets";

interface AdminOverview {
  metrics: {
    uniqueVisitors: number;
    indiaVisitors: number;
    intlVisitors: number;
    pageViews: number;
    editorStarts: number;
    creationsCompleted: number;
    standardDownloads: number;
    premiumDownloads: number;
    premiumSelections: number;
    checkoutStarts: number;
    shareClicks: number;
    livePaidCount: number;
    sandboxPaidCount: number;
    pendingCount: number;
    failedCount: number;
    liveRevenueMinor: Record<string, number>;
    sandboxRevenueMinor: Record<string, number>;
    conversionRate: number;
    adImpressions: number | null;
  };
  categories: Array<{ category: string; count: number }>;
  styles: Array<{ style: string; count: number }>;
  countries: Array<{
    countryCode: string;
    countryName: string;
    visitors: number;
    creations: number;
    freeDownloads: number;
    premiumPurchases: number;
    revenueInrMinor: number;
    revenueUsdMinor: number;
  }>;
  recentOrders: Array<{
    id: string;
    market: string;
    countryCode: string;
    provider: string;
    isSandbox: boolean;
    planType: string;
    currency: string;
    amountMinor: number;
    status: string;
    transactionRef: string | null;
    productCategory: string | null;
    style: string | null;
    verifiedAt: string | null;
    verifiedBy: string | null;
    createdAt: string;
  }>;
  collections: Array<{
    id: string;
    slug: string;
    name: string;
    status: string;
    isSponsored: boolean;
    sponsorName: string | null;
    launchDate: string;
  }>;
  integrations: {
    paymentsEnabled: boolean;
    paymentSandboxMode: boolean;
    cashfreeConfigured: boolean;
    cashfreeEnvironment: string;
    paypalConfigured: boolean;
    paypalEnvironment: string;
    manualQrConfigured: boolean;
    adsEnabled: boolean;
    adsFlagRaw: boolean;
    adsenseConfigured: boolean;
    hasExplicitEntitlementSecret: boolean;
  };
}

export function AdminClient({
  initialAuthenticated,
  adminConfigured,
}: {
  initialAuthenticated: boolean;
  adminConfigured: boolean;
}) {
  const [authed, setAuthed] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AdminOverview | null>(null);
  const [actionBusy, setActionBusy] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.status === 401) {
        setAuthed(false);
        setData(null);
        return;
      }
      if (res.ok) {
        setData((await res.json()) as AdminOverview);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authed) return;
    let active = true;
    fetch("/api/admin/overview", { cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          setAuthed(false);
          setData(null);
          return;
        }
        if (res.ok) {
          setData((await res.json()) as AdminOverview);
        }
      })
      .catch(() => {
        // Ignore transient network errors
      });
    return () => {
      active = false;
    };
  }, [authed]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setAuthError(json.error || "Sign in failed.");
        return;
      }
      setPassword("");
      setAuthed(true);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthed(false);
    setData(null);
  };

  const handleOrderAction = async (orderId: string, action: "approve" | "reject") => {
    setActionBusy(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        await loadOverview();
      }
    } finally {
      setActionBusy(null);
    }
  };

  if (!authed) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <div className="rounded-3xl border border-white/12 bg-[#12141A] p-7 space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F0A93B]/15 text-[#F0A93B]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-[#F4F5F7]">
                Internal Admin
              </h1>
              <p className="text-xs text-[#9BA1AD]">
                Live analytics &amp; payment verification
              </p>
            </div>
          </div>

          {!adminConfigured ? (
            <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200 space-y-2">
              <div className="flex items-center gap-2 font-bold">
                <ShieldAlert className="h-4 w-4" />
                Admin authentication not configured
              </div>
              <p>
                Set <code className="font-mono text-white">ADMIN_PASSWORD</code>{" "}
                in your server environment variables (see{" "}
                <code className="font-mono text-white">.env.example</code>) and
                restart the app. No default password is hardcoded.
              </p>
            </div>
          ) : (
            <form onSubmit={(e) => void handleLogin(e)} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-pw"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B6BCC8]"
                >
                  Admin Passphrase
                </label>
                <input
                  id="admin-pw"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0B0C10] px-3.5 py-2.5 text-sm text-white focus:border-[#F0A93B] focus:outline-none"
                />
              </div>
              {authError && (
                <p role="alert" className="text-xs font-medium text-red-300">
                  {authError}
                </p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-gradient-to-r from-[#F0A93B] to-[#D4881F] py-3 text-xs font-extrabold uppercase tracking-wider text-[#0B0C10] cursor-pointer disabled:opacity-60"
              >
                {loading ? "Signing in…" : "Sign In"}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const m = data?.metrics;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-[#F0A93B]">
            Internal Reporting · Actual Recorded Data Only
          </span>
          <h1 className="font-display text-2xl font-bold text-[#F4F5F7] sm:text-3xl">
            CineStamp Admin Dashboard
          </h1>
          <p className="mt-1 text-xs text-[#9BA1AD]">
            Displays real database events and orders only. No full IP addresses or
            uploaded customer photos are stored.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadOverview()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-[#F4F5F7] hover:bg-white/10 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-400/30 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/20 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {!data || !m ? (
        <div className="py-16 text-center text-sm text-[#9BA1AD]">
          Loading dashboard metrics…
        </div>
      ) : (
        <>
          {/* KPI Strip */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "Unique Visitor Sessions",
                value: m.uniqueVisitors.toString(),
                sub: `IN: ${m.indiaVisitors} · INTL: ${m.intlVisitors}`,
              },
              {
                label: "Creations Completed",
                value: m.creationsCompleted.toString(),
                sub: `Editor starts: ${m.editorStarts}`,
              },
              {
                label: "Downloads (Std / HD)",
                value: `${m.standardDownloads} / ${m.premiumDownloads}`,
                sub: `Shares clicked: ${m.shareClicks}`,
              },
              {
                label: "Verified Live Revenue",
                value: `${formatMoney(m.liveRevenueMinor.INR || 0, "INR")} · ${formatMoney(m.liveRevenueMinor.USD || 0, "USD")}`,
                sub: `Live paid: ${m.livePaidCount} · Conv: ${m.conversionRate}% · Failed: ${m.failedCount}`,
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-2xl border border-white/10 bg-[#12141A] p-5 space-y-1.5"
              >
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#9BA1AD]">
                  {kpi.label}
                </span>
                <p className="font-display text-2xl font-bold text-[#F4F5F7]">
                  {kpi.value}
                </p>
                <p className="text-xs text-[#7E8594]">{kpi.sub}</p>
              </div>
            ))}
          </div>

          {m.sandboxPaidCount > 0 && (
            <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
              Sandbox test orders (excluded from live revenue):{" "}
              <strong>{m.sandboxPaidCount}</strong> paid (
              {formatMoney(m.sandboxRevenueMinor.INR || 0, "INR")} /{" "}
              {formatMoney(m.sandboxRevenueMinor.USD || 0, "USD")}).
            </div>
          )}

          {/* Integration Status */}
          <section className="rounded-3xl border border-white/10 bg-[#12141A] p-6 space-y-4">
            <h2 className="flex items-center gap-2 text-sm font-mono uppercase tracking-wider text-[#F0A93B]">
              <CreditCard className="h-4 w-4" />
              Integration &amp; Environment Status (Secrets Hidden)
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
              {[
                { name: "PAYMENTS_ENABLED", on: data.integrations.paymentsEnabled },
                { name: "PAYMENT_SANDBOX_MODE", on: data.integrations.paymentSandboxMode },
                {
                  name: `Cashfree (${data.integrations.cashfreeEnvironment})`,
                  on: data.integrations.cashfreeConfigured,
                },
                {
                  name: `PayPal (${data.integrations.paypalEnvironment})`,
                  on: data.integrations.paypalConfigured,
                },
                { name: "Manual Merchant QR", on: data.integrations.manualQrConfigured },
                { name: "ADS_ENABLED (Active)", on: data.integrations.adsEnabled },
                { name: "AdSense Publisher ID", on: data.integrations.adsenseConfigured },
                {
                  name: "ENTITLEMENT_SECRET",
                  on: data.integrations.hasExplicitEntitlementSecret,
                },
              ].map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between rounded-xl border border-white/8 bg-[#0D0F14] px-3.5 py-2.5"
                >
                  <span className="text-[#C4C9D4]">{item.name}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                      item.on
                        ? "bg-[#64D6C2]/15 text-[#64D6C2]"
                        : "bg-white/8 text-[#7E8594]"
                    }`}
                  >
                    {item.on ? "ON" : "OFF"}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-[#7E8594]">
              Ad impressions:{" "}
              {m.adImpressions === null
                ? "Not connected (reported via your approved ad provider dashboard once enabled)."
                : m.adImpressions}
            </p>
          </section>

          {/* Country Breakdown & Category/Style */}
          <div className="grid gap-6 lg:grid-cols-12">
            <section className="lg:col-span-7 rounded-3xl border border-white/10 bg-[#12141A] p-6 space-y-4">
              <h2 className="flex items-center gap-2 text-sm font-mono uppercase tracking-wider text-[#F0A93B]">
                <Globe className="h-4 w-4" />
                Country Analytics (By ISO Code)
              </h2>
              {data.countries.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#7E8594]">
                  No visitor events recorded yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-white/10 font-mono text-[10px] uppercase text-[#9BA1AD]">
                      <tr>
                        <th className="py-2 pr-3">Country</th>
                        <th className="py-2 px-2 text-right">Visitors</th>
                        <th className="py-2 px-2 text-right">Creations</th>
                        <th className="py-2 px-2 text-right">Free DL</th>
                        <th className="py-2 px-2 text-right">Paid (Live)</th>
                        <th className="py-2 pl-2 text-right">Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] text-[#D4D8E2]">
                      {data.countries.map((c) => (
                        <tr key={c.countryCode}>
                          <td className="py-2.5 pr-3 font-medium">
                            {c.countryName}{" "}
                            <span className="font-mono text-[#7E8594]">
                              ({c.countryCode})
                            </span>
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono">{c.visitors}</td>
                          <td className="py-2.5 px-2 text-right font-mono">{c.creations}</td>
                          <td className="py-2.5 px-2 text-right font-mono">{c.freeDownloads}</td>
                          <td className="py-2.5 px-2 text-right font-mono">{c.premiumPurchases}</td>
                          <td className="py-2.5 pl-2 text-right font-mono">
                            {c.revenueInrMinor > 0
                              ? formatMoney(c.revenueInrMinor, "INR")
                              : c.revenueUsdMinor > 0
                                ? formatMoney(c.revenueUsdMinor, "USD")
                                : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="lg:col-span-5 rounded-3xl border border-white/10 bg-[#12141A] p-6 space-y-5">
              <h2 className="flex items-center gap-2 text-sm font-mono uppercase tracking-wider text-[#F0A93B]">
                <BarChart3 className="h-4 w-4" />
                Category &amp; Style Activity
              </h2>
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-[#C4C9D4]">By Style</h3>
                {data.styles.length === 0 ? (
                  <p className="text-xs text-[#7E8594]">No events yet.</p>
                ) : (
                  data.styles.map((s) => {
                    const max = Math.max(...data.styles.map((x) => x.count), 1);
                    return (
                      <div key={s.style} className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="capitalize text-[#E2E5EC]">{s.style}</span>
                          <span className="font-mono text-[#9BA1AD]">{s.count}</span>
                        </div>
                        <div className="h-2 rounded-full bg-white/8 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              s.style === "cinematic" ? "bg-[#F0A93B]" : "bg-[#FFCB45]"
                            }`}
                            style={{ width: `${(s.count / max) * 100}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="space-y-3 border-t border-white/10 pt-4">
                <h3 className="text-xs font-semibold text-[#C4C9D4]">By Category</h3>
                {data.categories.length === 0 ? (
                  <p className="text-xs text-[#7E8594]">No events yet.</p>
                ) : (
                  data.categories.map((c) => {
                    const max = Math.max(...data.categories.map((x) => x.count), 1);
                    return (
                      <div key={c.category} className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="font-mono text-[#E2E5EC]">{c.category}</span>
                          <span className="font-mono text-[#9BA1AD]">{c.count}</span>
                        </div>
                        <div className="h-2 rounded-full bg-white/8 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#64D6C2]"
                            style={{ width: `${(c.count / max) * 100}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>

          {/* Payment Orders & Manual Verification */}
          <section className="rounded-3xl border border-white/10 bg-[#12141A] p-6 space-y-4">
            <h2 className="text-sm font-mono uppercase tracking-wider text-[#F0A93B]">
              Recent Payment Orders ({data.recentOrders.length})
            </h2>
            {data.recentOrders.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#7E8594]">
                No payment orders have been created yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/10 font-mono text-[10px] uppercase text-[#9BA1AD]">
                    <tr>
                      <th className="py-2 pr-3">Order ID</th>
                      <th className="py-2 px-2">Provider</th>
                      <th className="py-2 px-2">Plan</th>
                      <th className="py-2 px-2">Amount</th>
                      <th className="py-2 px-2">UTR / Ref</th>
                      <th className="py-2 px-2">Status</th>
                      <th className="py-2 pl-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] text-[#D4D8E2]">
                    {data.recentOrders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="py-2.5 pr-3 font-mono text-[11px]">
                          {ord.id}
                          {ord.isSandbox && (
                            <span className="ml-1.5 rounded bg-amber-400/20 px-1.5 py-0.5 text-[9px] text-amber-300">
                              SBX
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-2 font-mono">{ord.provider}</td>
                        <td className="py-2.5 px-2">{ord.planType}</td>
                        <td className="py-2.5 px-2 font-mono">
                          {formatMoney(
                            ord.amountMinor,
                            ord.currency === "INR" ? "INR" : "USD"
                          )}
                        </td>
                        <td className="py-2.5 px-2 font-mono text-[#9BA1AD]">
                          {ord.transactionRef || "—"}
                        </td>
                        <td className="py-2.5 px-2">
                          <span
                            className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase font-bold ${
                              ord.status === "paid"
                                ? "bg-[#64D6C2]/15 text-[#64D6C2]"
                                : ord.status === "failed"
                                  ? "bg-red-500/15 text-red-300"
                                  : "bg-amber-400/15 text-amber-300"
                            }`}
                          >
                            {ord.status}
                          </span>
                        </td>
                        <td className="py-2.5 pl-2 text-right">
                          {ord.status === "pending" && ord.provider === "manual_qr" ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={actionBusy === ord.id}
                                onClick={() => void handleOrderAction(ord.id, "approve")}
                                className="inline-flex items-center gap-1 rounded-full bg-[#64D6C2] px-2.5 py-1 text-[10px] font-bold text-[#0B0C10] cursor-pointer"
                              >
                                <CheckCircle2 className="h-3 w-3" />
                                Verify
                              </button>
                              <button
                                type="button"
                                disabled={actionBusy === ord.id}
                                onClick={() => void handleOrderAction(ord.id, "reject")}
                                className="inline-flex items-center gap-1 rounded-full border border-red-400/40 px-2.5 py-1 text-[10px] font-bold text-red-300 cursor-pointer"
                              >
                                <XCircle className="h-3 w-3" />
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] text-[#6E7585]">
                              {ord.verifiedBy || "—"}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Collections Catalog */}
          <section className="rounded-3xl border border-white/10 bg-[#12141A] p-6 space-y-4">
            <h2 className="flex items-center gap-2 text-sm font-mono uppercase tracking-wider text-[#F0A93B]">
              <Layers className="h-4 w-4" />
              Collections &amp; Sponsorship Slots
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
              {data.collections.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-white/10 bg-[#0D0F14] p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase text-[#9BA1AD]">
                      {c.slug}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase font-bold ${
                        c.status === "active"
                          ? "bg-[#F0A93B]/20 text-[#FCD385]"
                          : "bg-white/8 text-[#9BA1AD]"
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <p className="font-semibold text-[#F4F5F7]">{c.name}</p>
                  <p className="text-[11px] text-[#7E8594]">
                    {c.isSponsored && c.sponsorName
                      ? `Sponsor: ${c.sponsorName}`
                      : "Unsponsored (slot ready)"}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
