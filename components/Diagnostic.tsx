"use client";
import Link from "next/link";
import { useState } from "react";
import { erreurs } from "@/lib/erreurs";
import { iconeTerminal } from "@/lib/icones";
import { BoutonCopier } from "./Copier";
import { BoutonRecherche } from "./Recherche";

export function Diagnostic({ commandes }: { commandes: string[] }) {
  const [i, setI] = useState(0);
  const e = erreurs[i];
  return (
    <div className="diagnostic">
      <div className="messages">
        <ul>
          {erreurs.map((x, n) => (
            <li key={x.nom}><button aria-pressed={n === i} onClick={() => setI(n)}><strong>{x.nom}</strong><span>{x.ou}</span></button></li>
          ))}
        </ul>
        <BoutonRecherche className="autre">Une autre erreur ? Cherche-la</BoutonRecherche>
      </div>
      <div className="resultat" aria-live="polite">
        <div key={e.nom} className="arrive">
          <p className="sens">{e.sens}</p>
          <h3>Causes fréquentes</h3>
          <ul className="causes">{e.causes.map((c) => <li key={c}>{c}</li>)}</ul>
          <h3>À taper en premier</h3>
          <figure className="code term"><figcaption><span dangerouslySetInnerHTML={{ __html: iconeTerminal }} /><BoutonCopier /></figcaption><pre tabIndex={0}><code dangerouslySetInnerHTML={{ __html: commandes[i] }} /></pre></figure>
          <Link href={e.lien}>Lire la fiche {e.fiche}</Link>
        </div>
      </div>
    </div>
  );
}
