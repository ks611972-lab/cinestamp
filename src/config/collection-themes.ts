import type { CollectionThemeKey, DesignStyle, ProductCategory } from "@/types";

export interface CollectionProductCopy {
  title: string;
  shortTitle: string;
  badge: string;
  description: string;
}

export interface CollectionThemeConfig {
  key: CollectionThemeKey;
  slug: string;
  displayName: string;
  galleryHeadline: string;
  gallerySubtitle: string;
  tagline: string;
  supportingMessage: string;
  classificationLabel: string;
  studioHeading: string;
  studioSubheading: string;
  disclaimer: string;
  styleLabels: Record<DesignStyle, string>;
  styleShortLabels: Record<DesignStyle, string>;
  palette: {
    bg: string;
    panel: string;
    primary: string;
    primarySoft: string;
    secondary: string;
    silver: string;
    accent: string;
    funAccent: string;
  };
  products: Record<ProductCategory, CollectionProductCopy>;
}

export const COLLECTION_THEMES: Record<CollectionThemeKey, CollectionThemeConfig> = {
  doomsday: {
    key: "doomsday",
    slug: "doomsday-archive",
    displayName: "THE DOOMSDAY ARCHIVE",
    galleryHeadline: "THE DOOMSDAY ARCHIVE",
    gallerySubtitle: "Your experience deserves a place in history.",
    tagline: "WHEN THE UNIVERSE ENDS, YOUR STORY REMAINS.",
    supportingMessage:
      "One night. One collapsing universe. A memory that survives everything.",
    classificationLabel: "SOVEREIGN CLEARANCE · SEAL Ω · CLASSIFIED ARCHIVE",
    studioHeading: "SOVEREIGN ARCHIVE STUDIO",
    studioSubheading:
      "Inscribe your survivor record below. Preview updates live — all photographs stay strictly on your device.",
    disclaimer:
      "The Doomsday Archive is an original, unofficial, fan-made keepsake collection inspired by broad gothic, mystical, and science-fiction visual themes. CineStamp is not affiliated with, endorsed by, or connected to any film studio, entertainment franchise, or cinema operator. Not a valid admission ticket or official ID.",
    styleLabels: {
      cinematic: "Cinematic Realm",
      fun: "Arcane Meme",
    },
    styleShortLabels: {
      cinematic: "Cinematic",
      fun: "Fun / Meme",
    },
    palette: {
      bg: "#080B09",
      panel: "#101914",
      primary: "#176B46",
      primarySoft: "#123D2B",
      secondary: "#B59A62",
      silver: "#D0D0C5",
      accent: "#A2B98A",
      funAccent: "#D4BA7A",
    },
    products: {
      "survivor-id": {
        title: "MULTIVERSE SURVIVOR ID",
        shortTitle: "Survivor ID",
        badge: "IDENTITY CREDENTIAL",
        description:
          "Emerald metallic identity credentials with pointed gothic architecture, runic inlays, and atmospheric lighting.",
      },
      "movie-night-wrapped": {
        title: "FINAL NIGHT REPORT",
        shortTitle: "Final Night Report",
        badge: "ARCHIVAL REPORT",
        description:
          "Aged illuminated manuscripts, emerald technical interfaces, and gold-sealed telemetry from your unforgettable night.",
      },
      "last-squad-standing": {
        title: "LAST SQUAD STANDING",
        shortTitle: "Last Squad Standing",
        badge: "SQUAD POSTER",
        description:
          "Dramatic emerald-and-obsidian ensemble posters and chivalric rosters framed by gothic cathedrals and alpine fortresses.",
      },
      "classified-report": {
        title: "CLASSIFIED DOOMSDAY DOSSIER",
        shortTitle: "Classified Dossier",
        badge: "SEALED DOSSIER",
        description:
          "Sophisticated dark archival dossiers with emerald security markings, metallic silver details, and ancient gold seals.",
      },
    },
  },
  classic: {
    key: "classic",
    slug: "premiere-night",
    displayName: "Premiere Night Collection",
    galleryHeadline: "Premiere Night Collection",
    gallerySubtitle:
      "First-day screenings, midnight shows & unforgettable cinema runs.",
    tagline: "YOUR NIGHT. YOUR STORY.",
    supportingMessage:
      "Create something worth keeping from a night worth remembering.",
    classificationLabel: "SIGNATURE EDITION // SERIES 01",
    studioHeading: "Personalisation Studio",
    studioSubheading:
      "Switch between Cinematic & Fun anytime without losing your text.",
    disclaimer:
      "For entertainment and personal keepsake use only. Not an official cinema ticket, admission pass, or studio merchandise. CineStamp is independent and not affiliated with any film studio or cinema operator.",
    styleLabels: {
      cinematic: "Cinematic",
      fun: "Fun & Meme",
    },
    styleShortLabels: {
      cinematic: "Cinematic",
      fun: "Fun",
    },
    palette: {
      bg: "#0B0C10",
      panel: "#12141A",
      primary: "#F0A93B",
      primarySoft: "#D4881F",
      secondary: "#FCD385",
      silver: "#9BA1AD",
      accent: "#64D6C2",
      funAccent: "#FFCB45",
    },
    products: {
      "survivor-id": {
        title: "Survivor Identity",
        shortTitle: "Survivor ID",
        badge: "Personal Pass",
        description:
          "A personalised fictional survivor badge with your portrait, city, decorative serial code, and signature tagline.",
      },
      "movie-night-wrapped": {
        title: "Movie Night Wrapped",
        shortTitle: "Night Wrapped",
        badge: "Stats Report",
        description:
          "A playful, personalised post-show report tracking ratings, emotional damage, crew size, and your boldest verdict.",
      },
      "last-squad-standing": {
        title: "Last Squad Standing",
        shortTitle: "Squad Poster",
        badge: "Group Poster",
        description:
          "A bespoke group keepsake poster for up to five friends — complete with crew name, roles, and a group photo.",
      },
      "classified-report": {
        title: "Classified Incident Report",
        shortTitle: "Incident Report",
        badge: "Fictional Dossier",
        description:
          "A dramatic or hilarious archival dossier logging your fictional emotional damage, status, and field comment.",
      },
    },
  },
};

export function isDoomsdayCollection(slug: string | null | undefined): boolean {
  return slug === "doomsday-archive";
}

export function getCollectionTheme(
  slug: string | null | undefined
): CollectionThemeConfig {
  return isDoomsdayCollection(slug)
    ? COLLECTION_THEMES.doomsday
    : COLLECTION_THEMES.classic;
}
