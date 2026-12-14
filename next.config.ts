import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep links to the old site's routes working.
  redirects() {
    return [
      { source: '/bio', destination: '/story', permanent: true },
      { source: '/work', destination: '/#work', permanent: true }
    ];
  },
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
