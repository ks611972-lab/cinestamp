import type {
  CollectibleFormState,
  DesignStyle,
  ProductCategory,
} from "@/types";

export interface ProductMeta {
  id: ProductCategory;
  title: string;
  shortTitle: string;
  badge: string;
  description: string;
  longDescription: string;
  supportsPhoto: boolean;
  photoHint: string;
  photoAspect: number; // width / height
  templates: Record<
    DesignStyle,
    {
      name: string;
      subtitle: string;
    }
  >;
}

export const PRODUCT_CATEGORIES: ProductMeta[] = [
  {
    id: "survivor-id",
    title: "Survivor Identity",
    shortTitle: "Survivor ID",
    badge: "Personal Pass",
    description:
      "A personalised fictional survivor badge with your portrait, city, decorative serial code, and signature tagline.",
    longDescription:
      "Mark the midnight screening or epic finale with a sleek, decorative survivor card. Clearly fictional artwork — never mimics official IDs.",
    supportsPhoto: true,
    photoHint: "Square portrait works best (optional)",
    photoAspect: 1,
    templates: {
      cinematic: {
        name: "Obsidian Clearance",
        subtitle: "Brushed gold foil & dark spotlight card",
      },
      fun: {
        name: "Pop-Sticker Badge",
        subtitle: "Bright cream lanyard badge with playful stamps",
      },
    },
  },
  {
    id: "movie-night-wrapped",
    title: "Movie Night Wrapped",
    shortTitle: "Night Wrapped",
    badge: "Stats Report",
    description:
      "A playful, personalised post-show report tracking ratings, emotional damage, crew size, and your boldest verdict.",
    longDescription:
      "Turn your post-credits debrief into a share-ready infographic card with humorous user-selected ratings and your favourite scene.",
    supportsPhoto: true,
    photoHint: "Optional selfie or cinema lobby snap",
    photoAspect: 1,
    templates: {
      cinematic: {
        name: "Premiere Chronicle",
        subtitle: "Metallic amber stat bars on deep crimson-noir",
      },
      fun: {
        name: "Sunburst Recap",
        subtitle: "Punchy retro-pop recap with meme badges",
      },
    },
  },
  {
    id: "last-squad-standing",
    title: "Last Squad Standing",
    shortTitle: "Squad Poster",
    badge: "Group Poster",
    description:
      "A bespoke group keepsake poster for up to five friends — complete with crew name, roles, and a group photo.",
    longDescription:
      "Built for the group chat. Add up to 5 squad members with custom or funny roles and drop in a cropped photo from the night.",
    supportsPhoto: true,
    photoHint: "Wide group photo works best (optional)",
    photoAspect: 4 / 3,
    templates: {
      cinematic: {
        name: "Ensemble Edition",
        subtitle: "Theatrical billing block with warm gold rim frame",
      },
      fun: {
        name: "Chaos Crew Zine",
        subtitle: "Colourful indie zine poster with sticker roles",
      },
    },
  },
  {
    id: "classified-report",
    title: "Classified Incident Report",
    shortTitle: "Incident Report",
    badge: "Fictional Dossier",
    description:
      "A dramatic or hilarious archival dossier logging your fictional emotional damage, status, and field comment.",
    longDescription:
      "Document an unforgettable cliffhanger like an archival intelligence file. Clearly labeled as fictional entertainment artwork.",
    supportsPhoto: true,
    photoHint: "Optional subject mugshot / selfie",
    photoAspect: 1,
    templates: {
      cinematic: {
        name: "Archival File // Noir",
        subtitle: "Graphite radar dossier with amber redaction marks",
      },
      fun: {
        name: "Top Secret-ish Memo",
        subtitle: "Stamped cream clipboard memo with coral alerts",
      },
    },
  },
];

export const PRODUCT_MAP: Record<ProductCategory, ProductMeta> = {
  "survivor-id": PRODUCT_CATEGORIES[0],
  "movie-night-wrapped": PRODUCT_CATEGORIES[1],
  "last-squad-standing": PRODUCT_CATEGORIES[2],
  "classified-report": PRODUCT_CATEGORIES[3],
};

export function isValidCategory(value: string | null | undefined): value is ProductCategory {
  return Boolean(value && value in PRODUCT_MAP);
}

export function isValidStyle(value: string | null | undefined): value is DesignStyle {
  return value === "cinematic" || value === "fun";
}

export const SURVIVOR_PERSONALITIES = [
  "Popcorn Tactician",
  "Spoiler Shield",
  "Post-Credits Loyalist",
  "Midnight Owl",
  "Quietly Overthinking",
  "Front-Row Daredevil",
  "Trailer Historian",
  "Crying in 4K",
];

export const SURVIVAL_STATUS_OPTIONS = [
  "STILL PROCESSING",
  "BARELY MADE IT",
  "READY FOR PART II",
  "OUT OF POPCORN",
  "CERTIFIED WITNESS",
  "NEEDS CHAI ASAP",
];

export const INCIDENT_CLASSIFICATIONS = [
  "LEVEL-4 CLIFFHANGER",
  "MIDNIGHT PLOT TWIST",
  "MULTIVERSE-ADJACENT CHAOS",
  "OVERWHELMING FINALE",
  "UNSCHEDULED FEELINGS",
  "POST-CREDITS SHOCKWAVE",
];

export const INCIDENT_STATUS_OPTIONS = [
  "Mentally unavailable",
  "Staring at the ceiling",
  "Booking a rewatch",
  "Arguing in the parking lot",
  "Temporarily speechless",
  "Emotionally buffering",
];

export const INCIDENT_SURVIVAL_OPTIONS = [
  "Under investigation",
  "Confirmed, mostly intact",
  "Requires iced coffee",
  "Awaiting sequel",
  "Saved by comic relief",
];

export const SQUAD_ROLE_SUGGESTIONS = [
  "Ticket Captain",
  "Popcorn Smuggler",
  "Always 10 Min Late",
  "Lore Explainer",
  "First to Cry",
  "Post-Credits Guard",
  "Snack Negotiator",
  "Seat Strategist",
];

// --- Doomsday Archive option lists ---
export const DOOMSDAY_CLASSIFICATIONS = [
  "MULTIVERSE SURVIVOR",
  "OMEGA WITNESS",
  "TIMELINE ANOMALY",
  "BREACH EVACUEE",
  "POST-CREDITS REMNANT",
  "ZERO-HOUR OBSERVER",
];

export const DOOMSDAY_SURVIVAL_STATUSES = [
  "STILL ALIVE",
  "BARELY INTACT",
  "SOMEHOW ALIVE",
  "EMOTIONALLY FRACTURED",
  "DISPLACED IN TIME",
  "AWAITING EXTRACTION",
];

export const DOOMSDAY_REALITY_STATUSES = [
  "UNSTABLE",
  "COLLAPSING",
  "FRACTURED",
  "CRITICAL",
  "COMPROMISED",
  "CORRUPTED",
];

export const DOOMSDAY_MEME_CONDITIONS = [
  "NEEDS THERAPY",
  "QUESTIONING EVERYTHING",
  "RUNNING ON POPCORN",
  "EMOTIONALLY BANKRUPT",
  "STARING AT THE WALL",
  "ZERO SURVIVAL INSTINCT",
];

export const DOOMSDAY_TIMELINE_STABILITIES = [
  "FAILED",
  "CRITICAL",
  "CORRUPTED",
  "SHATTERED",
  "OFFLINE",
  "UNSTABLE",
];

export const DOOMSDAY_DAMAGE_LEVELS = [
  "CRITICAL",
  "CATASTROPHIC",
  "OMEGA",
  "SEVERE",
  "EXTINCTION-TIER",
];

export const DOOMSDAY_INCIDENT_CLASSIFICATIONS = [
  "REALITY COLLAPSE",
  "MULTIVERSE CONVERGENCE",
  "DIMENSIONAL BREACH",
  "TIMELINE EXTINCTION",
  "COSMIC ANOMALY // Ω",
  "TOTAL EMOTIONAL FALLOUT",
];

export const DOOMSDAY_SQUAD_ROLES_CINEMATIC = [
  "THE STRATEGIST",
  "RECON SPECIALIST",
  "SIGNAL OPERATOR",
  "BREACH VANGUARD",
  "LAST WITNESS",
  "ARCHIVIST",
];

export const DOOMSDAY_SQUAD_ROLES_FUN = [
  "THE PLANNER",
  "THE PANIC BUTTON",
  "THE SACRIFICE",
  "THE ONE WHO KNOWS NOTHING",
  "THE LAST BRAIN CELL",
  "FORGOT THE CHARGER",
  "FIRST TO CRY",
  "SNACK HOARDER",
];

export function generateDecorativeId(prefix = "CS"): string {
  const num = Math.floor(100000 + Math.random() * 899999);
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const c1 = chars[Math.floor(Math.random() * chars.length)];
  const c2 = chars[Math.floor(Math.random() * chars.length)];
  return `${prefix}-${num}-${c1}${c2}`;
}

function getDefaultDate(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Sample data used strictly as clearly-labeled example previews & optional defaults.
 */
export function createSampleFormState(includeSamplePhotos = false): CollectibleFormState {
  const today = getDefaultDate();
  return {
    "survivor-id": {
      fullName: "Aanya Sharma",
      city: "Mumbai",
      eventDate: today,
      venue: "Screen 4 · Grand Pavilion",
      eventName: "Midnight Premiere Night",
      tagline: "Survived the cliffhanger on half a tub of caramel popcorn.",
      personality: "Post-Credits Loyalist",
      survivalStatus: "STILL PROCESSING",
      idNumber: "CS-842910-MX",
      photoDataUrl: includeSamplePhotos ? "/assets/sample-portrait.png" : null,
    },
    "movie-night-wrapped": {
      customerName: "Rohan Verma",
      eventName: "Opening Night Screening",
      eventDate: today,
      venue: "Orion Plaza Cinema, Bengaluru",
      friendsAttending: 5,
      entertainmentRating: 10,
      emotionalDamage: 96,
      brainCellsLost: 88,
      regrets: 0,
      favouriteMoment: "The entire row gasping at the final silhouette.",
      personalVerdict: "Zero notes. Already planning the weekend rewatch.",
      photoDataUrl: includeSamplePhotos ? "/assets/sample-portrait.png" : null,
    },
    "last-squad-standing": {
      groupName: "Row G Legends",
      eventName: "First Day First Show",
      city: "Hyderabad",
      eventDate: today,
      tagline: "Arrived during trailers. Left debating until 2:30 AM.",
      members: [
        { name: "Meera", role: "Lore Explainer" },
        { name: "Kabir", role: "Ticket Captain" },
        { name: "Tara", role: "Snack Negotiator" },
      ],
      photoDataUrl: includeSamplePhotos ? "/assets/sample-squad.png" : null,
    },
    "classified-report": {
      subjectName: "Vikram Nair",
      eventName: "Late-Night Premiere",
      city: "Delhi NCR",
      eventDate: today,
      classification: "LEVEL-4 CLIFFHANGER",
      damagePercent: 97,
      currentStatus: "Mentally unavailable",
      survivalStatus: "Under investigation",
      personalComment:
        "Thought it was a casual Friday outing. Left with seventeen theories.",
      caseCode: "FILE-094-PM",
      photoDataUrl: includeSamplePhotos ? "/assets/sample-portrait.png" : null,
    },
  };
}

/**
 * Rich, clearly-labelled apocalyptic sample data for THE DOOMSDAY ARCHIVE
 * gallery previews and initial editor defaults.
 */
export function createDoomsdaySampleFormState(
  includeSamplePhotos = false
): CollectibleFormState {
  const today = getDefaultDate();
  return {
    "survivor-id": {
      fullName: "AANYA SHARMA",
      city: "MUMBAI · WARD IV",
      eventDate: today,
      venue: "GRAND SANCTUM CINEMA",
      eventName: "THE CONVERGENCE",
      tagline: "When the stained glass shattered at midnight, we stayed through every credit.",
      personality: "Post-Credits Loyalist",
      survivalStatus: "STILL ALIVE",
      classification: "MULTIVERSE SURVIVOR",
      realityStatus: "UNSTABLE",
      panicLevel: 100,
      condition: "NEEDS THERAPY",
      idNumber: "DA-8429-ΩX",
      photoDataUrl: includeSamplePhotos
        ? "/assets/doomsday/sample-portrait.jpg"
        : null,
    },
    "movie-night-wrapped": {
      customerName: "ROHAN VERMA",
      eventName: "MULTIVERSE COLLAPSE",
      eventDate: today,
      venue: "ORION PLAZA · BENGALURU",
      friendsAttending: 5,
      entertainmentRating: 10,
      emotionalDamage: 99,
      brainCellsLost: 100, // 0% brain cells remaining
      regrets: 0,
      timelineStability: "FAILED",
      favouriteMoment:
        "The entire hall went dead silent when the final portal tore open.",
      personalVerdict: "WORTH EVERY SECOND.",
      photoDataUrl: includeSamplePhotos
        ? "/assets/doomsday/sample-m2.jpg"
        : null,
    },
    "last-squad-standing": {
      groupName: "SECTOR 7 REMNANTS",
      eventName: "MIDNIGHT CONVERGENCE",
      city: "HYDERABAD",
      eventDate: today,
      tagline: "NO PLAN. NO MERCY. NO SECOND CHANCES.",
      members: [
        {
          name: "MEERA",
          role: "THE PLANNER",
          photoDataUrl: includeSamplePhotos
            ? "/assets/doomsday/sample-m1.jpg"
            : null,
        },
        {
          name: "KABIR",
          role: "THE PANIC BUTTON",
          photoDataUrl: includeSamplePhotos
            ? "/assets/doomsday/sample-m2.jpg"
            : null,
        },
        {
          name: "TARA",
          role: "THE LAST BRAIN CELL",
          photoDataUrl: includeSamplePhotos
            ? "/assets/doomsday/sample-m3.jpg"
            : null,
        },
      ],
      photoDataUrl: includeSamplePhotos
        ? "/assets/doomsday/sample-squad.jpg"
        : null,
    },
    "classified-report": {
      subjectName: "PRIYA MENON",
      eventName: "MIDNIGHT CONVERGENCE",
      city: "NEW DELHI",
      eventDate: today,
      classification: "REALITY COLLAPSE",
      damagePercent: 97,
      damageLevel: "CRITICAL",
      timelineStatus: "CORRUPTED",
      currentStatus: "Mentally unavailable",
      survivalStatus: "UNKNOWN",
      personalComment: "NO FURTHER QUESTIONS.",
      caseCode: "ARC-094-Ω",
      photoDataUrl: includeSamplePhotos
        ? "/assets/doomsday/sample-portrait.jpg"
        : null,
    },
  };
}

export function createBlankFormState(): CollectibleFormState {
  const today = getDefaultDate();
  return {
    "survivor-id": {
      fullName: "",
      city: "",
      eventDate: today,
      venue: "",
      eventName: "Premiere Night",
      tagline: "",
      personality: "Post-Credits Loyalist",
      survivalStatus: "STILL PROCESSING",
      idNumber: generateDecorativeId("CS"),
      photoDataUrl: null,
    },
    "movie-night-wrapped": {
      customerName: "",
      eventName: "",
      eventDate: today,
      venue: "",
      friendsAttending: 3,
      entertainmentRating: 9,
      emotionalDamage: 85,
      brainCellsLost: 70,
      regrets: 0,
      favouriteMoment: "",
      personalVerdict: "",
      photoDataUrl: null,
    },
    "last-squad-standing": {
      groupName: "",
      eventName: "",
      city: "",
      eventDate: today,
      tagline: "",
      members: [
        { name: "", role: "Ticket Captain" },
        { name: "", role: "Snack Negotiator" },
      ],
      photoDataUrl: null,
    },
    "classified-report": {
      subjectName: "",
      eventName: "",
      city: "",
      eventDate: today,
      classification: "LEVEL-4 CLIFFHANGER",
      damagePercent: 90,
      currentStatus: "Mentally unavailable",
      survivalStatus: "Under investigation",
      personalComment: "",
      caseCode: generateDecorativeId("FILE").slice(0, 14),
      photoDataUrl: null,
    },
  };
}
