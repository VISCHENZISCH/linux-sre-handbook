import type { NextConfig } from "next";

// Anciennes pages HTML -> nouvelles fiches
const anciennes: Record<string, string> = {
  index: "/", diagnostic: "/devops/diagnostic-en-production", admin: "/devops/durcir-un-serveur",
  maintenance: "/devops/maintenance-et-sauvegardes", architecture: "/devops/docker",
  performance: "/devops/tuning-du-noyau", pratiques: "/devops/sre-et-budget-erreur",
  kubernetes: "/devops/kubernetes", reference: "/questions", ressources: "/ressources",
};

const config: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: __dirname },
  async redirects() {
    return Object.entries(anciennes).flatMap(([p, destination]) => [
      { source: `/${p}.html`, destination, permanent: true },
      ...(p === "index" || p === "ressources" ? [] : [{ source: `/${p}`, destination, permanent: true }]),
    ]);
  },
  async headers() {
    return [{ source: "/photos/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] }, { source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    ] }];
  },
};
export default config;
