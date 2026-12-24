import type { Metadata } from "next";

// L'adresse publique. Vercel la fournit au build ; SITE_URL la remplace si tu utilises un autre domaine.
const hote = process.env.SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://linux-sre-handbook.vercel.app");
export const site = hote.replace(/\/$/, "");
export const depot = "https://github.com/VISCHENZISCH/linux-sre-handbook";

// Titre, description, adresse officielle et aperçu de partage d'une page
export const pageMeta = (titre: string, description: string, chemin: string, type: "website" | "article" = "website"): Metadata => ({
  title: titre, description, alternates: { canonical: chemin },
  openGraph: { type, siteName: "OpenBook", locale: "fr_FR", title: titre, description, url: chemin },
  twitter: { card: "summary_large_image", title: titre, description },
});
