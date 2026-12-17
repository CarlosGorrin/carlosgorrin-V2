import type { NextConfig } from "next";
import { compilations, locales } from "./lib/site";

const lang = `:lang(${locales.join("|")})`;

const nextConfig: NextConfig = {
  // Keep links to the old site's routes working.
  redirects() {
    return [
      { source: '/bio', destination: '/about', permanent: true },
      { source: `/${lang}/story`, destination: '/:lang/about', permanent: true },
      { source: '/work', destination: '/#work', permanent: true },
      // Projects folded into a compilation keep their old URL working: they land on their section of its page.
      ...Object.entries(compilations).flatMap(([page, slugs]) =>
        slugs.map(slug => ({ source: `/${lang}/work/${slug}`, destination: `/:lang/work/${page}#${slug}`, permanent: true }))
      )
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
