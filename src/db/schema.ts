import {
  pgTable,
  text,
  boolean,
  integer,
  timestamp,
  jsonb,
  serial,
  index,
} from "drizzle-orm/pg-core";

export interface CollectionPricingOverrides {
  IN?: { singleMinor?: number; packMinor?: number };
  INTL?: { singleMinor?: number; packMinor?: number };
}

export const collections = pgTable("collections", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull(),
  description: text("description").notNull(),
  bannerUrl: text("banner_url").notNull(),
  status: text("status").notNull().default("active"), // active | upcoming | retired
  launchDate: timestamp("launch_date", { withTimezone: true }).notNull().defaultNow(),
  retirementDate: timestamp("retirement_date", { withTimezone: true }),
  isSponsored: boolean("is_sponsored").notNull().default(false),
  sponsorName: text("sponsor_name"),
  sponsorBadgeText: text("sponsor_badge_text"),
  sponsorLogoUrl: text("sponsor_logo_url"),
  availableCategories: jsonb("available_categories").$type<string[]>().notNull(),
  availableStyles: jsonb("available_styles").$type<string[]>().notNull(),
  pricingOverrides: jsonb("pricing_overrides").$type<CollectionPricingOverrides | null>(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const paymentOrders = pgTable(
  "payment_orders",
  {
    id: text("id").primaryKey(),
    idempotencyKey: text("idempotency_key").notNull().unique(),
    market: text("market").notNull(), // IN | INTL
    countryCode: text("country_code").notNull().default("XX"),
    provider: text("provider").notNull(), // cashfree | paypal | manual_qr | sandbox_test
    isSandbox: boolean("is_sandbox").notNull().default(false),
    planType: text("plan_type").notNull(), // single | pack_3
    currency: text("currency").notNull(), // INR | USD
    amountMinor: integer("amount_minor").notNull(),
    status: text("status").notNull().default("created"), // created | pending | paid | failed | refunded | expired
    providerOrderId: text("provider_order_id"),
    providerPaymentId: text("provider_payment_id"),
    transactionRef: text("transaction_ref"), // Customer-submitted UTR for manual approved merchant QR
    collectionSlug: text("collection_slug"),
    productCategory: text("product_category"),
    style: text("style"),
    failureReason: text("failure_reason"),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    verifiedBy: text("verified_by"),
    metadata: jsonb("metadata").$type<Record<string, unknown> | null>(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_payment_orders_status").on(table.status),
    index("idx_payment_orders_country").on(table.countryCode),
    index("idx_payment_orders_created").on(table.createdAt),
  ]
);

export const entitlements = pgTable(
  "entitlements",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .unique()
      .references(() => paymentOrders.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    planType: text("plan_type").notNull(), // single | pack_3
    isSandbox: boolean("is_sandbox").notNull().default(false),
    totalCredits: integer("total_credits").notNull(),
    remainingCredits: integer("remaining_credits").notNull(),
    status: text("status").notNull().default("active"), // active | exhausted | revoked
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_entitlements_status").on(table.status)]
);

export const entitlementRedemptions = pgTable(
  "entitlement_redemptions",
  {
    id: text("id").primaryKey(),
    entitlementId: text("entitlement_id")
      .notNull()
      .references(() => entitlements.id, { onDelete: "cascade" }),
    productCategory: text("product_category").notNull(),
    style: text("style").notNull(),
    format: text("format").notNull().default("png"),
    collectionSlug: text("collection_slug"),
    redeemedAt: timestamp("redeemed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_redemptions_entitlement").on(table.entitlementId)]
);

export const webhookEvents = pgTable(
  "webhook_events",
  {
    id: text("id").primaryKey(),
    provider: text("provider").notNull(),
    externalEventId: text("external_event_id").notNull().unique(),
    eventType: text("event_type").notNull(),
    orderId: text("order_id"),
    signatureValid: boolean("signature_valid").notNull().default(false),
    processed: boolean("processed").notNull().default(false),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
    receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_webhook_events_provider").on(table.provider)]
);

export const analyticsEvents = pgTable(
  "analytics_events",
  {
    id: serial("id").primaryKey(),
    sessionHash: text("session_hash").notNull(),
    eventName: text("event_name").notNull(),
    countryCode: text("country_code").notNull().default("XX"),
    market: text("market").notNull().default("INTL"),
    collectionSlug: text("collection_slug"),
    productCategory: text("product_category"),
    style: text("style"),
    path: text("path"),
    metadata: jsonb("metadata").$type<Record<string, unknown> | null>(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_analytics_event_name").on(table.eventName),
    index("idx_analytics_country").on(table.countryCode),
    index("idx_analytics_created").on(table.createdAt),
    index("idx_analytics_session").on(table.sessionHash),
  ]
);

export const adminSessions = pgTable(
  "admin_sessions",
  {
    id: text("id").primaryKey(),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_admin_sessions_expires").on(table.expiresAt)]
);
