import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Solo el Dockerfile lo pide: `next start` no sirve un build standalone.
  output: process.env.STANDALONE ? "standalone" : undefined,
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
