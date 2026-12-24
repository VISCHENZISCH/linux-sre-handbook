"use client";
import Link from "next/link";
import { useState } from "react";
import type { Logo } from "@/lib/logos";
import { BoutonCopier } from "./Copier";
import { LogoTech } from "./LogoTech";

export type Fichier = { nom: string; html: string; note: string; lien: string; titre: string; logo: Logo };

export function Editeur({ fichiers }: { fichiers: Fichier[] }) {
  const [i, setI] = useState(0);
  const f = fichiers[i];
  return (
    <div className="editeur">
      <div className="editeur-liste" role="group" aria-label="Choisir un fichier">
        {fichiers.map((x, n) => <button key={x.nom} aria-pressed={n === i} onClick={() => setI(n)}><LogoTech nom={x.logo} petit />{x.nom.split("/").pop()}</button>)}
      </div>
      <figure className="code vs">
        <figcaption><span>{f.nom}</span><BoutonCopier /></figcaption>
        <pre key={f.nom} tabIndex={0}>
          <span className="numeros" aria-hidden="true">{f.html.split("\n").map((_, n) => n + 1).join("\n")}</span>
          <code dangerouslySetInnerHTML={{ __html: f.html }} />
        </pre>
      </figure>
      <p className="editeur-note" aria-live="polite">{f.note} <Link href={f.lien}>Lire la fiche {f.titre}</Link></p>
    </div>
  );
}
