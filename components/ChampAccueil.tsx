"use client";
import { useEffect, useRef, useState } from "react";
import { ChampRecherche } from "./Recherche";

const exemples = ["exit code 137", "Connection refused", "phishing", "Too many open files"];
const invite = "Rechercher…";

// Tant qu'on n'y touche pas, le champ écrit puis efface des exemples de recherche.
export function ChampAccueil() {
  const [exemple, setExemple] = useState(invite);
  const [q, setQ] = useState("");
  const minuteur = useRef(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let mot = 0, n = 0, efface = false;
    const pas = () => {
      n += efface ? -1 : 1;
      if (efface && !n) { efface = false; mot++; setExemple(invite); if (mot < exemples.length) minuteur.current = window.setTimeout(pas, 900); return; }
      setExemple(exemples[mot].slice(0, n));
      efface ||= n === exemples[mot].length;
      minuteur.current = window.setTimeout(pas, n === exemples[mot].length ? 1700 : efface ? 35 : 75);
    };
    minuteur.current = window.setTimeout(pas, 2200);
    return () => clearTimeout(minuteur.current);
  }, []);
  // Un clic ailleurs referme la liste
  const zone = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const clic = (e: PointerEvent) => { if (!zone.current?.contains(e.target as Node)) setQ(""); };
    addEventListener("pointerdown", clic);
    return () => removeEventListener("pointerdown", clic);
  }, []);
  return (
    <div className="recherche-accueil" role="search" ref={zone}>
      <ChampRecherche q={q} setQ={setQ} invite={exemple} onQuitter={() => setQ("")} onFocus={() => { clearTimeout(minuteur.current); setExemple(invite); }} />
    </div>
  );
}
