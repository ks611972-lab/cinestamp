"use client";

const SESSION_KEY = "cs_anon_sid";

export function getAnonymousSessionId(): string {
  if (typeof window === "undefined") return "ssr_anon";
  try {
    let sid = window.sessionStorage.getItem(SESSION_KEY);
    if (!sid || sid.length < 8) {
      sid =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID().replace(/-/g, "").slice(0, 24)
          : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
      window.sessionStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return `mem_${Date.now().toString(36)}`;
  }
}

export function trackEvent(params: {
  eventName:
    | "page_view"
    | "category_selected"
    | "style_selected"
    | "editor_started"
    | "creation_completed"
    | "download_standard"
    | "download_premium"
    | "premium_selected"
    | "checkout_started"
    | "share_clicked";
  collectionSlug?: string | null;
  productCategory?: string | null;
  style?: string | null;
  path?: string | null;
  metadata?: Record<string, string | number | boolean>;
}): void {
  if (typeof window === "undefined") return;
  try {
    const payload = JSON.stringify({
      sessionId: getAnonymousSessionId(),
      eventName: params.eventName,
      collectionSlug: params.collectionSlug ?? null,
      productCategory: params.productCategory ?? null,
      style: params.style ?? null,
      path: params.path ?? window.location.pathname,
      metadata: params.metadata ?? null,
    });

    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/analytics/event", blob);
      return;
    }

    void fetch("/api/analytics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    });
  } catch {
    // Analytics must never interrupt UX
  }
}
