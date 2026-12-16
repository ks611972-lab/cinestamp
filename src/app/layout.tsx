import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import {
  Inter,
  Cinzel,
  Cormorant_Garamond,
  Oswald,
  Anton,
  Chakra_Petch,
  Bricolage_Grotesque,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { BRAND } from "@/config/brand";
import { getServerEnv } from "@/config/env";
import { getServerMarketPricing } from "@/config/markets";
import { resolveRequestMarket } from "@/services/geolocation";
import { getAvailableProvidersForMarket } from "@/services/payments";
import { getEntitlementFromCookie } from "@/services/payments/entitlements";
import { AppProvider } from "@/context/AppContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ConsentBanner } from "@/components/ConsentBanner";
import { PageViewTracker } from "@/components/PageViewTracker";
import type { MarketConfigResponse } from "@/types";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-cinzel",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-oswald",
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const anton = Anton({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-anton",
  display: "swap",
});

const chakraPetch = Chakra_Petch({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-chakra",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0B0C10",
  width: "device-width",
  initialScale: 1,
};

function safeMetadataBase(raw: string): URL {
  try {
    return new URL(raw);
  } catch {
    return new URL("https://cinestamp.example");
  }
}

export const metadata: Metadata = {
  metadataBase: safeMetadataBase(BRAND.domain),
  title: {
    default: `${BRAND.name} — ${BRAND.tagline} | Personalised Digital Collectibles`,
    template: `%s | ${BRAND.name}`,
  },
  description: BRAND.description,
  keywords: [
    "digital collectibles",
    "movie night keepsake",
    "survivor identity card",
    "movie night wrapped",
    "squad poster generator",
    "premiere night souvenir",
    "personalised digital artwork",
    "CineStamp",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: BRAND.name,
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: BRAND.subheadline,
    url: BRAND.domain,
    images: [
      {
        url: "/assets/doomsday/banner-doomsday.jpg",
        width: 1600,
        height: 900,
        alt: `${BRAND.name} — ${BRAND.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: BRAND.subheadline,
    images: ["/assets/doomsday/banner-doomsday.jpg"],
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [geo, entitlement] = await Promise.all([
    resolveRequestMarket(),
    getEntitlementFromCookie(),
  ]);
  const env = getServerEnv();
  const pricing = getServerMarketPricing(geo.market);

  const initialMarket: MarketConfigResponse = {
    detectedCountry: geo.detectedCountry,
    countryCode: geo.countryCode,
    market: geo.market,
    isManualOverride: geo.isManualOverride,
    pricing,
    paymentsEnabled: env.paymentsEnabled,
    sandboxMode: env.paymentSandboxMode,
    availableProviders: getAvailableProvidersForMarket(geo.market),
    adsEnabled: env.adsEnabled,
    adsenseClientId: env.adsEnabled ? env.adsenseClientId : "",
    adsenseSlots: env.adsEnabled
      ? env.adsenseSlots
      : { home: "", collections: "", preview: "" },
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: BRAND.name,
    description: BRAND.description,
    url: BRAND.domain,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: pricing.currency,
    },
  };

  const loadAdSense =
    env.adsEnabled &&
    Boolean(env.adsenseClientId) &&
    !(entitlement.active && entitlement.remainingCredits > 0);

  return (
    <html
      lang="en"
      className={`${inter.variable} ${cinzel.variable} ${cormorant.variable} ${oswald.variable} ${anton.variable} ${chakraPetch.variable} ${bricolage.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#0B0C10] font-sans text-[#F4F5F7] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {loadAdSense && (
          <Script
            async
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(env.adsenseClientId)}`}
            crossOrigin="anonymous"
          />
        )}
        <AppProvider
          initialMarket={initialMarket}
          initialEntitlement={entitlement}
        >
          <PageViewTracker />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <ConsentBanner />
        </AppProvider>
      </body>
    </html>
  );
}
