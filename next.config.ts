import type { NextConfig } from "next";

// `bun run export` writes the whole site to out/ as plain files, for self-hosting and Docker.
const isExport = process.env.SITE_EXPORT === "1";

const nextConfig: NextConfig = {
  // Next.js cannot use these two together with an export yet.
  cacheComponents: !isExport,
  partialPrefetching: !isExport,
  // create/index.html opens on any web host without rewrite rules.
  ...(isExport && { output: "export", trailingSlash: true }),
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
