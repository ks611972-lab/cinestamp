"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  createDoomsdaySampleFormState,
  createSampleFormState,
  isValidCategory,
  isValidStyle,
} from "@/config/products";
import {
  DOOMSDAY_COLLECTION_SLUG,
  getDefaultTemplateForCategory,
  isValidTemplateId,
  TEMPLATE_MAP,
} from "@/config/templates";
import type {
  CollectibleDataMap,
  CollectibleFormState,
  DesignStyle,
  EntitlementState,
  ExportFormat,
  ExportTier,
  MarketCode,
  MarketConfigResponse,
  ProductCategory,
  TemplateId,
} from "@/types";

export interface LastExportArtifact {
  category: ProductCategory;
  style: DesignStyle;
  templateId?: TemplateId;
  collectionSlug?: string;
  tier: ExportTier;
  format: ExportFormat;
  filename: string;
  width: number;
  height: number;
  dataUrl: string;
  blob?: Blob;
  createdAt: number;
}

type AdConsentState = "unknown" | "granted" | "denied";

interface AppContextValue {
  market: MarketConfigResponse;
  marketLoading: boolean;
  setMarketPreference: (pref: MarketCode | "auto") => Promise<void>;
  entitlement: EntitlementState;
  refreshEntitlement: () => Promise<void>;
  adConsent: AdConsentState;
  setAdConsent: (value: "granted" | "denied") => void;
  consentModalOpen: boolean;
  setConsentModalOpen: (open: boolean) => void;
  // Editor state preserved across routes & style switches
  category: ProductCategory;
  setCategory: (cat: ProductCategory) => void;
  style: DesignStyle;
  setStyle: (style: DesignStyle) => void;
  collectionSlug: string;
  collectionName: string;
  setCollection: (slug: string, name: string) => void;
  templateId: TemplateId;
  setTemplateId: (id: TemplateId) => void;
  formState: CollectibleFormState;
  updateCategoryData: <C extends ProductCategory>(
    cat: C,
    updater:
      | Partial<CollectibleDataMap[C]>
      | ((prev: CollectibleDataMap[C]) => CollectibleDataMap[C])
  ) => void;
  resetCategoryData: (cat: ProductCategory, useSample?: boolean, includeSamplePhoto?: boolean) => void;
  // Export artifact for /success screen
  lastExport: LastExportArtifact | null;
  setLastExport: (artifact: LastExportArtifact | null) => void;
}

const DRAFT_STORAGE_KEY = "cs_editor_draft_v3";
const CONSENT_STORAGE_KEY = "cs_ad_consent_v1";

const AppContext = createContext<AppContextValue | null>(null);

interface StoredDraft {
  category?: ProductCategory;
  style?: DesignStyle;
  collectionSlug?: string;
  collectionName?: string;
  templateId?: TemplateId;
  formState?: Partial<CollectibleFormState>;
}

function stripPhotosForStorage(state: CollectibleFormState): CollectibleFormState {
  const keepPhoto = (url: string | null | undefined) => {
    if (!url) return null;
    if (url.startsWith("/assets/")) return url;
    if (url.startsWith("data:") && url.length < 280_000) return url;
    return null;
  };
  return {
    "survivor-id": { ...state["survivor-id"], photoDataUrl: keepPhoto(state["survivor-id"].photoDataUrl) },
    "movie-night-wrapped": { ...state["movie-night-wrapped"], photoDataUrl: keepPhoto(state["movie-night-wrapped"].photoDataUrl) },
    "last-squad-standing": {
      ...state["last-squad-standing"],
      photoDataUrl: keepPhoto(state["last-squad-standing"].photoDataUrl),
      members: state["last-squad-standing"].members.map((m) => ({
        ...m,
        photoDataUrl: keepPhoto(m.photoDataUrl),
      })),
    },
    "classified-report": { ...state["classified-report"], photoDataUrl: keepPhoto(state["classified-report"].photoDataUrl) },
  };
}

export function AppProvider({
  children,
  initialMarket,
  initialEntitlement,
}: {
  children: React.ReactNode;
  initialMarket: MarketConfigResponse;
  initialEntitlement: EntitlementState;
}) {
  const [market, setMarket] = useState<MarketConfigResponse>(initialMarket);
  const [marketLoading, setMarketLoading] = useState(false);
  const [entitlement, setEntitlement] =
    useState<EntitlementState>(initialEntitlement);
  const [adConsent, setAdConsentState] = useState<AdConsentState>("unknown");
  const [consentModalOpen, setConsentModalOpen] = useState(false);

  const [category, setCategoryRaw] = useState<ProductCategory>("survivor-id");
  const [style, setStyle] = useState<DesignStyle>("cinematic");
  const [collectionSlug, setCollectionSlug] = useState(DOOMSDAY_COLLECTION_SLUG);
  const [collectionName, setCollectionName] = useState("THE DOOMSDAY ARCHIVE");
  const [templateId, setTemplateIdRaw] = useState<TemplateId>("doom-id-credential");
  const [formState, setFormState] = useState<CollectibleFormState>(() =>
    createDoomsdaySampleFormState(false)
  );
  const [hydratedDraft, setHydratedDraft] = useState(false);
  const [lastExport, setLastExport] = useState<LastExportArtifact | null>(null);

  const setCategory = useCallback(
    (cat: ProductCategory) => {
      setCategoryRaw(cat);
      setTemplateIdRaw((prev) => {
        const cur = TEMPLATE_MAP[prev];
        if (cur && cur.category === cat && cur.collectionSlug === collectionSlug) {
          return prev;
        }
        return getDefaultTemplateForCategory(collectionSlug, cat).id;
      });
    },
    [collectionSlug]
  );

  const setTemplateId = useCallback((id: TemplateId) => {
    const def = TEMPLATE_MAP[id];
    if (!def) return;
    setTemplateIdRaw(id);
    setCategoryRaw(def.category);
    setCollectionSlug(def.collectionSlug);
    setCollectionName(
      def.collectionSlug === DOOMSDAY_COLLECTION_SLUG
        ? "THE DOOMSDAY ARCHIVE"
        : "Premiere Night Collection"
    );
  }, []);

  // Hydrate consent & session-only draft on mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedConsent = window.localStorage.getItem(CONSENT_STORAGE_KEY);
        if (savedConsent === "granted" || savedConsent === "denied") {
          setAdConsentState(savedConsent);
        }
        const urlParams = new URLSearchParams(window.location.search);
        const urlCat = urlParams.get("category");
        const urlStyle = urlParams.get("style");
        const urlTemplate = urlParams.get("template");
        const urlCol = urlParams.get("collection");
        const hasUrlRoute = Boolean(
          isValidCategory(urlCat) || isValidTemplateId(urlTemplate) || urlCol
        );
        const rawDraft = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
        if (rawDraft) {
          const parsed = JSON.parse(rawDraft) as StoredDraft;
          if (!hasUrlRoute) {
            if (isValidCategory(parsed.category)) setCategoryRaw(parsed.category);
            if (parsed.collectionSlug) setCollectionSlug(parsed.collectionSlug);
            if (parsed.collectionName) setCollectionName(parsed.collectionName);
            if (isValidTemplateId(parsed.templateId)) {
              setTemplateIdRaw(parsed.templateId);
            }
          }
          if (!isValidStyle(urlStyle) && isValidStyle(parsed.style)) {
            setStyle(parsed.style);
          }
          if (parsed.formState) {
            const base = createDoomsdaySampleFormState(false);
            setFormState({
              "survivor-id": { ...base["survivor-id"], ...parsed.formState["survivor-id"] },
              "movie-night-wrapped": {
                ...base["movie-night-wrapped"],
                ...parsed.formState["movie-night-wrapped"],
              },
              "last-squad-standing": {
                ...base["last-squad-standing"],
                ...parsed.formState["last-squad-standing"],
              },
              "classified-report": {
                ...base["classified-report"],
                ...parsed.formState["classified-report"],
              },
            });
          }
        }
      } catch {
        // Ignore storage errors in private browsing
      } finally {
        setHydratedDraft(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Persist draft in sessionStorage (cleared when browser tab closes)
  useEffect(() => {
    if (!hydratedDraft) return;
    try {
      const payload: StoredDraft = {
        category,
        style,
        collectionSlug,
        collectionName,
        templateId,
        formState: stripPhotosForStorage(formState),
      };
      window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [hydratedDraft, category, style, collectionSlug, collectionName, templateId, formState]);

  const setAdConsent = useCallback((value: "granted" | "denied") => {
    setAdConsentState(value);
    setConsentModalOpen(false);
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, value);
    } catch {
      // Ignore
    }
  }, []);

  const setMarketPreference = useCallback(async (pref: MarketCode | "auto") => {
    setMarketLoading(true);
    try {
      const res = await fetch("/api/market/preference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ market: pref }),
      });
      if (res.ok) {
        const data = (await res.json()) as MarketConfigResponse;
        setMarket(data);
      }
    } finally {
      setMarketLoading(false);
    }
  }, []);

  const refreshEntitlement = useCallback(async () => {
    try {
      const res = await fetch("/api/entitlements/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as EntitlementState;
        setEntitlement(data);
      }
    } catch {
      // Keep previous state
    }
  }, []);

  const setCollection = useCallback((slug: string, name: string) => {
    setCollectionSlug(slug);
    setCollectionName(name);
    setTemplateIdRaw((prev) => {
      const cur = TEMPLATE_MAP[prev];
      if (cur && cur.collectionSlug === slug) return prev;
      return getDefaultTemplateForCategory(slug, cur?.category || "survivor-id").id;
    });
  }, []);

  const updateCategoryData = useCallback(
    <C extends ProductCategory>(
      cat: C,
      updater:
        | Partial<CollectibleDataMap[C]>
        | ((prev: CollectibleDataMap[C]) => CollectibleDataMap[C])
    ) => {
      setFormState((prev) => ({
        ...prev,
        [cat]:
          typeof updater === "function"
            ? updater(prev[cat])
            : { ...prev[cat], ...updater },
      }));
    },
    []
  );

  const resetCategoryData = useCallback(
    (cat: ProductCategory, useSample = true, includeSamplePhoto = false) => {
      const sample =
        collectionSlug === DOOMSDAY_COLLECTION_SLUG
          ? createDoomsdaySampleFormState(includeSamplePhoto)
          : createSampleFormState(includeSamplePhoto);
      setFormState((prev) => ({
        ...prev,
        [cat]: useSample
          ? sample[cat]
          : {
              ...sample[cat],
              photoDataUrl: null,
            },
      }));
    },
    [collectionSlug]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      market,
      marketLoading,
      setMarketPreference,
      entitlement,
      refreshEntitlement,
      adConsent,
      setAdConsent,
      consentModalOpen,
      setConsentModalOpen,
      category,
      setCategory,
      style,
      setStyle,
      collectionSlug,
      collectionName,
      setCollection,
      templateId,
      setTemplateId,
      formState,
      updateCategoryData,
      resetCategoryData,
      lastExport,
      setLastExport,
    }),
    [
      market,
      marketLoading,
      setMarketPreference,
      entitlement,
      refreshEntitlement,
      adConsent,
      setAdConsent,
      consentModalOpen,
      category,
      setCategory,
      style,
      collectionSlug,
      collectionName,
      setCollection,
      templateId,
      setTemplateId,
      formState,
      updateCategoryData,
      resetCategoryData,
      lastExport,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
