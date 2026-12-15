import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep links to the old site's routes working.
  redirects() {
    return [
      { source: '/bio', destination: '/about', permanent: true },
      { source: '/:lang(en|es)/story', destination: '/:lang/about', permanent: true },
      { source: '/work', destination: '/#work', permanent: true },
      // Projects folded into "Early Days" (parts of 'beginnings' in lib/content.ts) land on their section there.
      ...['pippo', 'kft', 'dumau', 'kinema'].map(slug => ({
        source: `/:lang(en|es)/work/${slug}`,
        destination: `/:lang/work/beginnings#${slug}`,
        permanent: true
      }))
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
