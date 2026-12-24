"use client";
import { useEffect, useState } from "react";
import { iconesCopier } from "@/lib/icones";

export const BoutonCopier = () => <button type="button" className="copier" aria-label="Copier" title="Copier" dangerouslySetInnerHTML={{ __html: iconesCopier }} />;

// Un seul écouteur pour tous les boutons de copie du site. Le message est lu par les lecteurs d'écran.
export function Copier() {
  const [message, setMessage] = useState("");
  useEffect(() => {
    const minuteurs = new Map<Element, number>();
    const clic = async (e: MouseEvent) => {
      const b = (e.target as Element).closest<HTMLButtonElement>("button.copier");
      if (!b) return;
      let etat = "copie";
      try { await navigator.clipboard.writeText(b.closest(".code")?.querySelector("code")?.textContent ?? ""); }
      catch { etat = "refus"; }
      b.dataset.etat = etat;
      b.title = etat === "copie" ? "Copié" : "Copie refusée par le navigateur";
      setMessage(b.title);
      clearTimeout(minuteurs.get(b));
      minuteurs.set(b, window.setTimeout(() => { delete b.dataset.etat; b.title = "Copier"; setMessage(""); minuteurs.delete(b); }, 1800));
    };
    addEventListener("click", clic);
    return () => removeEventListener("click", clic);
  }, []);
  return <p className="hors-ecran" role="status">{message}</p>;
}
