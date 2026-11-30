import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // better-sqlite3 is a native database driver, so Next.js should load it
  // straight from node_modules instead of bundling it.
  serverExternalPackages: ["better-sqlite3"],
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
