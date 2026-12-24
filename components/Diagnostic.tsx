"use client";
import Link from "next/link";
import { useState } from "react";
import { erreurs } from "@/lib/erreurs";
import { BoutonRecherche } from "./Recherche";

export function Diagnostic() {
  const [i, setI] = useState(0);
  const e = erreurs[i];
  return (
    <>
      <div className="plaque plaque-gauche">
        <h2>Ce que tu vois</h2>
        <ul>
          {erreurs.map((x, n) => (
            <li key={x.nom}><button aria-pressed={n === i} onClick={() => setI(n)}><strong>{x.nom}</strong><span>{x.ou}</span></button></li>
          ))}
        </ul>
        <BoutonRecherche className="autre">Une autre erreur ? Cherche-la</BoutonRecherche>
      </div>
      <svg className="fleche" viewBox="0 0 90 40" aria-hidden="true"><path d="M2 20H84M66 4L84 20L66 36" /></svg>
      <div className="plaque plaque-droite" aria-live="polite">
        <h2>Ce qui se passe</h2>
        <p className="sens">{e.sens}</p>
        <ul className="causes">{e.causes.map((c) => <li key={c}>{c}</li>)}</ul>
        <p className="dabord">Tape d'abord</p>
        <pre tabIndex={0}><code>{e.cmd}</code></pre>
        <Link href={e.lien}>Lire « {e.fiche} »</Link>
      </div>
    </>
  );
}
