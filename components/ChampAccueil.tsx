"use client";
import { useEffect, useRef, useState } from "react";
import { ChampRecherche } from "./Recherche";

export function ChampAccueil() {
  const [q, setQ] = useState("");
  // Un clic ailleurs referme la liste
  const zone = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const clic = (e: PointerEvent) => { if (!zone.current?.contains(e.target as Node)) setQ(""); };
    addEventListener("pointerdown", clic);
    return () => removeEventListener("pointerdown", clic);
  }, []);
  return (
    <div className="recherche-accueil" role="search" ref={zone}>
      <ChampRecherche q={q} setQ={setQ} onQuitter={() => setQ("")} />
    </div>
  );
}
