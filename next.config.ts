import type { NextConfig } from "next";
import { sanity } from "next-sanity/live/cache-life";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  // Obsah ze Sanity drží cache dlouho, obnovuje ji <SanityLive /> při změně
  cacheLife: {
    default: sanity,
  },
  images: {
    // Zmenšování obrázků zajišťuje Sanity CDN (lib/sanityImageLoader.ts)
    loader: "custom",
    loaderFile: "./lib/sanityImageLoader.ts",
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io", pathname: "/images/**" },
    ],
  },
  partialPrefetching: true,
  // Fonty pro PDF faktury se čtou ze souboru, musí se přibalit k serverovým funkcím
  outputFileTracingIncludes: {
    "/tabor/prihlaska": ["./lib/invoice/fonts/**"],
    "/api/admin/*": ["./lib/invoice/fonts/**"],
    "/api/cron/*": ["./lib/invoice/fonts/**"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
