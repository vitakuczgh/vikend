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
