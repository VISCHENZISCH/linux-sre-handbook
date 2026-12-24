"use client";
import { useEffect } from "react";

// Ajoute un bouton « Copier » à chaque bloc de code de la fiche.
export function Copier() {
  useEffect(() => {
    const boutons: HTMLButtonElement[] = [];
    document.querySelectorAll<HTMLPreElement>(".fiche pre").forEach((pre) => {
      const code = pre.querySelector("code");
      if (!code) return;
      const cadre = document.createElement("div");
      cadre.className = "bloc-code";
      pre.replaceWith(cadre);
      cadre.append(pre);
      const b = document.createElement("button");
      b.type = "button"; b.className = "copier"; b.textContent = "Copier";
      b.onclick = async () => {
        const clone = code.cloneNode(true) as HTMLElement;
        clone.querySelectorAll(".c-prompt").forEach((p) => {
          if (p.nextSibling?.nodeType === 3) p.nextSibling.textContent = p.nextSibling.textContent!.replace(/^ /, "");
          p.remove();
        });
        try { await navigator.clipboard.writeText(clone.textContent ?? ""); b.textContent = "Copié"; }
        catch { b.textContent = "Copie refusée"; }
        setTimeout(() => (b.textContent = "Copier"), 1800);
      };
      cadre.append(b);
      boutons.push(b);
    });
    return () => boutons.forEach((b) => { const c = b.parentElement; const pre = c?.querySelector("pre"); if (c && pre) c.replaceWith(pre); });
  }, []);
  return null;
}
