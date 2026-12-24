import type { NextConfig } from "next";

// Anciennes pages HTML -> nouvelles fiches
const anciennes: Record<string, string> = {
  index: "/", diagnostic: "/devops/diagnostic-en-production", admin: "/devops/durcir-un-serveur",
  maintenance: "/devops/maintenance-et-sauvegardes", architecture: "/devops/docker",
  performance: "/devops/tuning-du-noyau", pratiques: "/devops/sre-et-budget-erreur",
  kubernetes: "/devops/kubernetes", reference: "/questions", ressources: "/ressources",
};

// Les scripts sont encore limités page par page : voir outils/csp.mjs
const dev = process.env.NODE_ENV === "development";
const csp = [
  "default-src 'self'", `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data:",
  `connect-src 'self'${dev ? " ws:" : ""}`, "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
].join("; ");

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
    return [{ source: "/(photos|logos)/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] }, { source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Content-Security-Policy", value: csp },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    ] }];
  },
};
export default config;
