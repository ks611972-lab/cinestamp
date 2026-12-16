/**
 * Centralized brand identity & legal placeholder configuration.
 * Keep all brand strings here so the working name, tagline, domain, or owner
 * details can be updated from a single location without touching UI components.
 */

export const BRAND = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "CineStamp",
  workingNameNote:
    "CineStamp is a provisional working brand name pending final trademark and domain clearance.",
  tagline: "Your Night. Your Story.",
  taglineUpper: "YOUR NIGHT. YOUR STORY.",
  coreIdea: "Create something worth keeping from a night worth remembering.",
  subheadline:
    "Turn your unforgettable moments into personalised digital collectibles.",
  description:
    "A modern digital collectibles and memory-generation platform. Create personalised keepsake artwork for movie nights, premieres, concerts, tournaments, and personal milestones — right in your browser.",
  domain: process.env.NEXT_PUBLIC_SITE_URL || "https://cinestamp.example",
  watermarkText: "Made with CineStamp",
  watermarkSubtext: "Fictional keepsake artwork",
  entertainmentDisclaimer:
    "For entertainment and personal keepsake use only. Not an official cinema ticket, admission pass, or government/studio-issued ID. CineStamp is independent and not affiliated with any film studio, franchise, cinema chain, or event organiser.",
  // Configurable owner placeholders — never fabricate company registrations or addresses
  owner: {
    legalName: process.env.NEXT_PUBLIC_OWNER_NAME || "[OWNER_LEGAL_NAME]",
    supportEmail:
      process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "[SUPPORT_EMAIL@DOMAIN.COM]",
    businessAddress:
      process.env.NEXT_PUBLIC_BUSINESS_ADDRESS || "[BUSINESS_ADDRESS]",
    jurisdiction: process.env.NEXT_PUBLIC_JURISDICTION || "India",
    grievanceOfficer:
      process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER || "[GRIEVANCE_OFFICER_NAME]",
  },
  social: {
    instagramHandle:
      process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE || "@cinestamp.example",
  },
  lastPolicyUpdate: "May 2026",
} as const;
