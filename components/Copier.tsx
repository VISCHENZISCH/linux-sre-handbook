"use client";
import { useEffect } from "react";

// Un seul écouteur pour tous les boutons « Copier » du site.
export function Copier() {
  useEffect(() => {
    const clic = async (e: MouseEvent) => {
      const b = (e.target as Element).closest<HTMLButtonElement>("button.copier");
      if (!b) return;
      try { await navigator.clipboard.writeText(b.closest(".code")?.querySelector("code")?.textContent ?? ""); b.textContent = "Copié"; }
      catch { b.textContent = "Copie refusée"; }
      setTimeout(() => (b.textContent = "Copier"), 1800);
    };
    addEventListener("click", clic);
    return () => removeEventListener("click", clic);
  }, []);
  return null;
}
