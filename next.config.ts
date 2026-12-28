import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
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
  /* URLs propres pour les démos : /demos/<slug> et /demos/<slug>/
     servent la page d'accueil du site de démonstration. */
  async redirects() {
    return [
      {
        source: "/demos/:slug",
        destination: "/demos/:slug/index.html",
        permanent: false,
      },
      {
        source: "/demos/:slug/",
        destination: "/demos/:slug/index.html",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
