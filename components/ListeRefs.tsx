"use client";
import { useState } from "react";

// Sur téléphone, une longue liste montre ses premières lignes. Sur grand écran, tout reste visible.
export function ListeRefs({ nb, nom, children }: { nb: number; nom: string; children: React.ReactNode }) {
  const [tout, setTout] = useState(false);
  const longue = nb > 6;
  return (
    <div>
      <ul className={longue && !tout ? "refs repliee" : "refs"}>{children}</ul>
      {longue && !tout && <button type="button" className="bouton clair deplier" aria-label={`Afficher les ${nb} liens : ${nom}`} onClick={() => setTout(true)}>Afficher les {nb} liens</button>}
    </div>
  );
}
