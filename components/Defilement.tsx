"use client";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Défilement fluide. Lenis le désactive seul si la personne a demandé moins d'animations.
export function Defilement() {
  const lenis = useRef<Lenis | null>(null);
  const chemin = usePathname();
  useEffect(() => {
    // autoToggle met la page en pause quand la recherche est ouverte (overflow: hidden dans le CSS)
    const l = new Lenis({ autoRaf: true, autoToggle: true, anchors: true, allowNestedScroll: true, stopInertiaOnNavigate: true, lerp: 0.12 });
    lenis.current = l;
    return () => { l.destroy(); lenis.current = null; };
  }, []);
  useEffect(() => { lenis.current?.reset(); }, [chemin]);
  return null;
}
