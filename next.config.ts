import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async headers() {
    const securityHeaders = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        value: "geolocation=(), camera=(), microphone=(), payment=(self)",
      },
    ];

    // Only emit X-Frame-Options: SAMEORIGIN when explicitly enabled for standalone
    // production deployments outside an embedded preview iframe.
    if (process.env.STRICT_FRAME_OPTIONS === "true") {
      securityHeaders.push({ key: "X-Frame-Options", value: "SAMEORIGIN" });
    }

    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
