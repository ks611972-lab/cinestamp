export type DesignStyle = "cinematic" | "fun";

export type ProductCategory =
  | "survivor-id"
  | "movie-night-wrapped"
  | "last-squad-standing"
  | "classified-report";

export type CollectionThemeKey = "classic" | "doomsday";

export type GalleryFilterKey =
  | "all"
  | "cinematic"
  | "fun"
  | "identity"
  | "reports"
  | "squad";

export type DoomsdayTemplateId =
  | "doom-id-credential"
  | "doom-id-dossier"
  | "doom-id-eclipse"
  | "doom-rep-analysis"
  | "doom-rep-damage"
  | "doom-rep-receipt"
  | "doom-sq-poster"
  | "doom-sq-roster"
  | "doom-sq-briefing"
  | "doom-dos-gov"
  | "doom-dos-containment"
  | "doom-dos-transmission";

export type ClassicTemplateId =
  | "classic-survivor-id"
  | "classic-movie-night-wrapped"
  | "classic-last-squad-standing"
  | "classic-classified-report";

export type TemplateId = DoomsdayTemplateId | ClassicTemplateId;

export interface TemplateDefinition {
  id: TemplateId;
  collectionSlug: string;
  category: ProductCategory;
  filterGroup: "identity" | "reports" | "squad";
  code: string;
  title: string;
  shortTitle: string;
  description: string;
  badge: string;
  defaultStyle: DesignStyle;
  accessTier: "free" | "premium";
  backgroundAsset: string;
  supportedStyles: DesignStyle[];
}

export type MarketCode = "IN" | "INTL";
export type CurrencyCode = "INR" | "USD";
export type PlanType = "standard" | "single" | "pack_3";
export type PaymentProviderId = "cashfree" | "paypal" | "manual_qr" | "sandbox_test";
export type ExportTier = "free" | "standard" | "premium";
export type ExportFormat = "png" | "webp";

export interface SurvivorIdData {
  fullName: string;
  city: string;
  eventDate: string;
  venue: string;
  eventName: string;
  tagline: string;
  personality: string;
  survivalStatus: string;
  idNumber: string;
  photoDataUrl: string | null;
  // Extended collection fields (used by The Doomsday Archive)
  classification?: string;
  realityStatus?: string;
  panicLevel?: number; // 0-100 (for Apocalypse Meme variant)
  condition?: string; // e.g. "NEEDS THERAPY"
}

export interface MovieNightWrappedData {
  customerName: string;
  eventName: string;
  eventDate: string;
  venue: string;
  friendsAttending: number;
  entertainmentRating: number; // 1-10
  emotionalDamage: number; // 0-100
  brainCellsLost: number; // 0-100 (brainCellsRemaining = 100 - brainCellsLost)
  regrets: number; // 0-10
  favouriteMoment: string;
  personalVerdict: string;
  photoDataUrl: string | null;
  // Extended collection fields
  timelineStability?: string;
}

export interface SquadMember {
  name: string;
  role: string;
  photoDataUrl?: string | null;
}

export interface LastSquadStandingData {
  groupName: string;
  eventName: string;
  city: string;
  eventDate: string;
  tagline: string;
  members: SquadMember[]; // up to 5
  photoDataUrl: string | null;
}

export interface ClassifiedReportData {
  subjectName: string;
  eventName: string;
  city: string;
  eventDate: string;
  classification: string;
  damagePercent: number; // 0-100
  currentStatus: string;
  survivalStatus: string;
  personalComment: string;
  caseCode: string;
  photoDataUrl: string | null;
  // Extended collection fields
  damageLevel?: string;
  timelineStatus?: string;
}

export interface CollectibleFormState {
  "survivor-id": SurvivorIdData;
  "movie-night-wrapped": MovieNightWrappedData;
  "last-squad-standing": LastSquadStandingData;
  "classified-report": ClassifiedReportData;
}

export type CollectibleDataMap = CollectibleFormState;

export interface MarketPricing {
  market: MarketCode;
  currency: CurrencyCode;
  symbol: string;
  standardMinor: number;
  standardFormatted: string;
  singleMinor: number;
  packMinor: number;
  singleFormatted: string;
  packFormatted: string;
  packCredits: number;
}

export interface AvailablePaymentProvider {
  id: PaymentProviderId;
  label: string;
  description: string;
  isSandbox: boolean;
  requiresManualVerification: boolean;
  manualQr?: {
    merchantName: string;
    upiId: string;
    imageUrl: string;
  };
}

export interface MarketConfigResponse {
  detectedCountry: string;
  countryCode: string;
  market: MarketCode;
  isManualOverride: boolean;
  pricing: MarketPricing;
  paymentsEnabled: boolean;
  sandboxMode: boolean;
  availableProviders: AvailablePaymentProvider[];
  adsEnabled: boolean;
  adsenseClientId: string;
  adsenseSlots: {
    home: string;
    collections: string;
    preview: string;
  };
}

export interface EntitlementState {
  active: boolean;
  id?: string;
  planType?: PlanType;
  isSandbox?: boolean;
  totalCredits: number;
  remainingCredits: number;
  expiresAt?: string | null;
}

export interface CollectionRecord {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  supportingMessage?: string;
  themeKey?: CollectionThemeKey;
  description: string;
  bannerUrl: string;
  status: "active" | "upcoming" | "retired";
  launchDate: string;
  retirementDate: string | null;
  isSponsored: boolean;
  sponsorName: string | null;
  sponsorBadgeText: string | null;
  sponsorLogoUrl: string | null;
  availableCategories: ProductCategory[];
  availableStyles: DesignStyle[];
  sortOrder: number;
}
