"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const garder = async (pages: string[], avance?: (n: number) => void) => {
  const travailleur = (await navigator.serviceWorker.ready).active, canal = new MessageChannel();
  canal.port1.onmessage = (e) => avance?.(e.data);
  travailleur?.postMessage({ garder: pages }, [canal.port2]);
};

// Garde chaque page ouverte pour la relire sans réseau. Inactif pendant le développement.
export function GardePages() {
  const chemin = usePathname();
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").then(() => garder([chemin])).catch(() => {});
  }, [chemin]);
  return null;
}

type Page = { u: string; t: string };
export function PagesGardees({ pages }: { pages: Page[] }) {
  const [gardees, setGardees] = useState<string[] | null>(null);
  const [n, setN] = useState(-1);
  const lister = async () => {
    try { setGardees((await (await caches.open("openbook-pages-1")).keys()).map((r) => new URL(r.url).pathname)); } catch { setGardees([]); }
  };
  useEffect(() => {
    lister();
    // Première visite : les pages arrivent pendant que le travailleur s'installe
    let essais = 0;
    const t = setInterval(() => { lister(); if (++essais === 5) clearInterval(t); }, 2000);
    return () => clearInterval(t);
  }, []);
  const tout = async () => { setN(0); await garder(pages.map((p) => p.u), (i) => { setN(i); if (i === pages.length) lister(); }); };
  if (!gardees) return null;
  const liste = pages.filter((p) => gardees.includes(p.u)), complet = liste.length === pages.length;
  return (
    <>
      {complet ? <p className="chapeau">Tout le site est gardé sur cet appareil.</p>
        : <button type="button" className="bouton" disabled={n >= 0 && n < pages.length} onClick={tout}>{n >= 0 && n < pages.length ? `${n} pages sur ${pages.length}` : "Garder tout le site"}</button>}
      <h2 className="grand-titre">Lisibles sans réseau</h2>
      {liste.length ? <ul className="questions-courtes">{liste.map((p) => <li key={p.u}><a href={p.u}>{p.t}</a></li>)}</ul> : <p className="vide">Aucune page pour l'instant. Ouvre une fiche, elle restera lisible ici.</p>}
    </>
  );
}
