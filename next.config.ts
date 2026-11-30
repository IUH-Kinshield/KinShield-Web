import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Next.js config options (KinShield Web — Dokploy auto-deploy verified) */
  cacheComponents: true,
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
