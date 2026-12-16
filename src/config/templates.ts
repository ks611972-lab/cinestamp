import type { ProductCategory, TemplateDefinition, TemplateId } from "@/types";

export const DOOMSDAY_COLLECTION_SLUG = "doomsday-archive";
export const CLASSIC_COLLECTION_SLUG = "premiere-night";

/**
 * 12 genuinely distinct emerald-gothic templates registered for THE DOOMSDAY ARCHIVE
 * (3 unique compositions per product × 4 products).
 * Every template renders in BOTH `cinematic` (Cinematic Realm) and `fun` (Arcane Meme)
 * styles using the obsidian, forest/emerald green, ethereal green, gunmetal, ancient gold,
 * and metallic silver palette.
 */
export const DOOMSDAY_TEMPLATES: TemplateDefinition[] = [
  // --- PRODUCT 1: MULTIVERSE SURVIVOR ID (Identity) ---
  {
    id: "doom-id-credential",
    collectionSlug: DOOMSDAY_COLLECTION_SLUG,
    category: "survivor-id",
    filterGroup: "identity",
    code: "ARC-ID-01",
    title: "Sovereign Emerald Credential",
    shortTitle: "Emerald Credential",
    description:
      "Pointed gothic-arched gunmetal and emerald-enamel shield badge suspended over glowing stained-glass cathedral windows, with runic pilasters and gold seal.",
    badge: "MULTIVERSE SURVIVOR ID",
    defaultStyle: "cinematic",
    accessTier: "free",
    backgroundAsset: "/assets/doomsday/bg-stained-glass.jpg",
    supportedStyles: ["cinematic", "fun"],
  },
  {
    id: "doom-id-dossier",
    collectionSlug: DOOMSDAY_COLLECTION_SLUG,
    category: "survivor-id",
    filterGroup: "identity",
    code: "ARC-ID-02",
    title: "Citadel Vault Record",
    shortTitle: "Citadel Record",
    description:
      "Asymmetric emerald-glass intelligence slab with tall arched portrait, runic glyph border, astrolabe resonance meter, and aged-vellum debrief ribbon.",
    badge: "MULTIVERSE SURVIVOR ID",
    defaultStyle: "fun",
    accessTier: "free",
    backgroundAsset: "/assets/doomsday/bg-gothic-vault.jpg",
    supportedStyles: ["cinematic", "fun"],
  },
  {
    id: "doom-id-eclipse",
    collectionSlug: DOOMSDAY_COLLECTION_SLUG,
    category: "survivor-id",
    filterGroup: "identity",
    code: "ARC-ID-03",
    title: "Rose Window Sanctum ID",
    shortTitle: "Rose Sanctum",
    description:
      "Full-bleed mystical monument haloing your circular medallion portrait inside an intricate 12-petal emerald-and-gold gothic rose window.",
    badge: "MULTIVERSE SURVIVOR ID",
    defaultStyle: "cinematic",
    accessTier: "premium",
    backgroundAsset: "/assets/doomsday/bg-rose-window.jpg",
    supportedStyles: ["cinematic", "fun"],
  },

  // --- PRODUCT 2: FINAL NIGHT REPORT (Reports) ---
  {
    id: "doom-rep-analysis",
    collectionSlug: DOOMSDAY_COLLECTION_SLUG,
    category: "movie-night-wrapped",
    filterGroup: "reports",
    code: "ARC-NR-04",
    title: "Arcane Telemetry Chronicle",
    shortTitle: "Arcane Telemetry",
    description:
      "Refined emerald technical interface floating over a dimensional vortex, featuring a dual-ring astrolabe damage gauge and timeline fracture graph.",
    badge: "FINAL NIGHT REPORT",
    defaultStyle: "cinematic",
    accessTier: "free",
    backgroundAsset: "/assets/doomsday/bg-emerald-rift.jpg",
    supportedStyles: ["cinematic", "fun"],
  },
  {
    id: "doom-rep-damage",
    collectionSlug: DOOMSDAY_COLLECTION_SLUG,
    category: "movie-night-wrapped",
    filterGroup: "reports",
    code: "ARC-NR-05",
    title: "Illuminated Chronicle Folio",
    shortTitle: "Chronicle Folio",
    description:
      "Aged antique parchment manuscript over a misty alpine fortress with illuminated emerald-and-gold border, brass-cornered portrait, and ribboned wax seal.",
    badge: "FINAL NIGHT REPORT",
    defaultStyle: "fun",
    accessTier: "free",
    backgroundAsset: "/assets/doomsday/bg-gothic-castle.jpg",
    supportedStyles: ["cinematic", "fun"],
  },
  {
    id: "doom-rep-receipt",
    collectionSlug: DOOMSDAY_COLLECTION_SLUG,
    category: "movie-night-wrapped",
    filterGroup: "reports",
    code: "ARC-NR-06",
    title: "Vault Dispatch Scroll",
    shortTitle: "Dispatch Scroll",
    description:
      "Narrow ornamental forest-vellum & silver archive scroll draped over an emerald-lit medieval sanctuary, flanked by vertical glowing runic pillars.",
    badge: "FINAL NIGHT REPORT",
    defaultStyle: "cinematic",
    accessTier: "premium",
    backgroundAsset: "/assets/doomsday/bg-throne-room.jpg",
    supportedStyles: ["cinematic", "fun"],
  },

  // --- PRODUCT 3: LAST SQUAD STANDING (Squad Posters) ---
  {
    id: "doom-sq-poster",
    collectionSlug: DOOMSDAY_COLLECTION_SLUG,
    category: "last-squad-standing",
    filterGroup: "squad",
    code: "ARC-SQ-07",
    title: "Cathedral Ensemble Poster",
    shortTitle: "Cathedral Poster",
    description:
      "Prestige theatrical one-sheet set in a grand emerald-lit sanctuary, framing a group photo or gothic lancet portrait panels beneath burnished gold-and-silver type.",
    badge: "LAST SQUAD STANDING",
    defaultStyle: "cinematic",
    accessTier: "free",
    backgroundAsset: "/assets/doomsday/bg-throne-room.jpg",
    supportedStyles: ["cinematic", "fun"],
  },
  {
    id: "doom-sq-roster",
    collectionSlug: DOOMSDAY_COLLECTION_SLUG,
    category: "last-squad-standing",
    filterGroup: "squad",
    code: "ARC-SQ-08",
    title: "Order of Survivors Manifest",
    shortTitle: "Order Manifest",
    description:
      "Regal oxidised-gunmetal roster over vaulted stone, stacking up to five metallic crest plaques with Roman ranks, individual portraits, and gold role ribbons.",
    badge: "LAST SQUAD STANDING",
    defaultStyle: "cinematic",
    accessTier: "free",
    backgroundAsset: "/assets/doomsday/bg-oxidised-metal.jpg",
    supportedStyles: ["cinematic", "fun"],
  },
  {
    id: "doom-sq-briefing",
    collectionSlug: DOOMSDAY_COLLECTION_SLUG,
    category: "last-squad-standing",
    filterGroup: "squad",
    code: "ARC-SQ-09",
    title: "Sanctum Triptych Gallery",
    shortTitle: "Sanctum Gallery",
    description:
      "Citadel war-table briefing over a misty mountain fortress with gold-clasped group frame, celestial astrolabe compass, and arched member portrait medallions.",
    badge: "LAST SQUAD STANDING",
    defaultStyle: "fun",
    accessTier: "premium",
    backgroundAsset: "/assets/doomsday/bg-gothic-castle.jpg",
    supportedStyles: ["cinematic", "fun"],
  },

  // --- PRODUCT 4: CLASSIFIED DOOMSDAY DOSSIER (Reports) ---
  {
    id: "doom-dos-gov",
    collectionSlug: DOOMSDAY_COLLECTION_SLUG,
    category: "classified-report",
    filterGroup: "reports",
    code: "ARC-CD-10",
    title: "Sovereign Classified File",
    shortTitle: "Sovereign File",
    description:
      "Sophisticated dark emerald-charcoal intelligence folder with brass-trimmed tab, silver ruled table, measured redactions, runic margin, and ancient gold wax seal.",
    badge: "CLASSIFIED DOSSIER",
    defaultStyle: "cinematic",
    accessTier: "free",
    backgroundAsset: "/assets/doomsday/bg-cloaked-hall.jpg",
    supportedStyles: ["cinematic", "fun"],
  },
  {
    id: "doom-dos-containment",
    collectionSlug: DOOMSDAY_COLLECTION_SLUG,
    category: "classified-report",
    filterGroup: "reports",
    code: "ARC-CD-11",
    title: "Dimensional Ward Monitor",
    shortTitle: "Ward Monitor",
    description:
      "Mystical emerald-and-silver containment HUD framing a swirling dimensional vortex with octagram runic ward rings, radial arc, and four telemetry pods.",
    badge: "CLASSIFIED DOSSIER",
    defaultStyle: "cinematic",
    accessTier: "free",
    backgroundAsset: "/assets/doomsday/bg-emerald-rift.jpg",
    supportedStyles: ["cinematic", "fun"],
  },
  {
    id: "doom-dos-transmission",
    collectionSlug: DOOMSDAY_COLLECTION_SLUG,
    category: "classified-report",
    filterGroup: "reports",
    code: "ARC-CD-12",
    title: "Ethereal Intercept Archive",
    shortTitle: "Ethereal Intercept",
    description:
      "Regal astral transmission folio over glowing stained glass, pairing a refracted Cinzel headline with a decaying emerald-gold harmonic waveform and transcript.",
    badge: "CLASSIFIED DOSSIER",
    defaultStyle: "fun",
    accessTier: "premium",
    backgroundAsset: "/assets/doomsday/bg-stained-glass.jpg",
    supportedStyles: ["cinematic", "fun"],
  },
];

export const CLASSIC_TEMPLATES: TemplateDefinition[] = [
  {
    id: "classic-survivor-id",
    collectionSlug: CLASSIC_COLLECTION_SLUG,
    category: "survivor-id",
    filterGroup: "identity",
    code: "PN-01",
    title: "Survivor Identity",
    shortTitle: "Classic Pass",
    description: "Brushed gold foil card (Cinematic) or bright cream pop badge (Fun).",
    badge: "Personal Pass",
    defaultStyle: "cinematic",
    accessTier: "free",
    backgroundAsset: "/assets/bg-cinematic-obsidian.png",
    supportedStyles: ["cinematic", "fun"],
  },
  {
    id: "classic-movie-night-wrapped",
    collectionSlug: CLASSIC_COLLECTION_SLUG,
    category: "movie-night-wrapped",
    filterGroup: "reports",
    code: "PN-02",
    title: "Movie Night Wrapped",
    shortTitle: "Classic Wrapped",
    description: "Premiere Chronicle stat bars (Cinematic) or Sunburst Recap (Fun).",
    badge: "Stats Report",
    defaultStyle: "cinematic",
    accessTier: "free",
    backgroundAsset: "/assets/bg-cinematic-crimson-gold.png",
    supportedStyles: ["cinematic", "fun"],
  },
  {
    id: "classic-last-squad-standing",
    collectionSlug: CLASSIC_COLLECTION_SLUG,
    category: "last-squad-standing",
    filterGroup: "squad",
    code: "PN-03",
    title: "Last Squad Standing",
    shortTitle: "Classic Squad",
    description: "Ensemble Edition billing poster (Cinematic) or Chaos Crew Zine (Fun).",
    badge: "Group Poster",
    defaultStyle: "cinematic",
    accessTier: "free",
    backgroundAsset: "/assets/bg-cinematic-crimson-gold.png",
    supportedStyles: ["cinematic", "fun"],
  },
  {
    id: "classic-classified-report",
    collectionSlug: CLASSIC_COLLECTION_SLUG,
    category: "classified-report",
    filterGroup: "reports",
    code: "PN-04",
    title: "Classified Incident Report",
    shortTitle: "Classic Dossier",
    description: "Archival File // Noir (Cinematic) or Top Secret-ish Memo (Fun).",
    badge: "Fictional Dossier",
    defaultStyle: "cinematic",
    accessTier: "free",
    backgroundAsset: "/assets/bg-cinematic-dossier.png",
    supportedStyles: ["cinematic", "fun"],
  },
];

export const ALL_TEMPLATES: TemplateDefinition[] = [
  ...DOOMSDAY_TEMPLATES,
  ...CLASSIC_TEMPLATES,
];

export const TEMPLATE_MAP: Record<TemplateId, TemplateDefinition> =
  ALL_TEMPLATES.reduce(
    (acc, tpl) => {
      acc[tpl.id] = tpl;
      return acc;
    },
    {} as Record<TemplateId, TemplateDefinition>
  );

export function isValidTemplateId(
  value: string | null | undefined
): value is TemplateId {
  return Boolean(value && value in TEMPLATE_MAP);
}

export function getTemplatesForCollection(
  collectionSlug: string
): TemplateDefinition[] {
  return collectionSlug === DOOMSDAY_COLLECTION_SLUG
    ? DOOMSDAY_TEMPLATES
    : CLASSIC_TEMPLATES;
}

export function getTemplatesForCategory(
  collectionSlug: string,
  category: ProductCategory
): TemplateDefinition[] {
  return getTemplatesForCollection(collectionSlug).filter(
    (t) => t.category === category
  );
}

export function getDefaultTemplateForCategory(
  collectionSlug: string,
  category: ProductCategory
): TemplateDefinition {
  const list = getTemplatesForCategory(collectionSlug, category);
  return list[0] ?? DOOMSDAY_TEMPLATES[0];
}
