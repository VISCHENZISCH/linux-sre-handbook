import type { MetadataRoute } from "next";
import { domaines, fichesDe } from "@/lib/domaines";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/questions", "/jargon", "/parcours", "/ressources", ...domaines.flatMap((d) => [`/${d.id}`, ...fichesDe(d).map((f) => `/${d.id}/${f.slug}`)])];
  return pages.map((p) => ({ url: site + p }));
}
