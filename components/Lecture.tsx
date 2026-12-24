"use client";
import Link from "next/link";
import { basculerLue, useLues, useRevision, useSues } from "@/lib/progres";
import { dues, jour } from "@/lib/revision";

const Coche = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>;

// « cle » vaut domaine/fiche, par exemple devops/docker
export function BoutonLue({ cle }: { cle: string }) {
  const lue = useLues().includes(cle);
  return <button type="button" className="bouton clair lire" aria-pressed={lue} onClick={() => basculerLue(cle)}>{lue && <Coche />}{lue ? "Fiche lue" : "Marquer comme lue"}</button>;
}

export const EtatLue = ({ cle }: { cle: string }) => (useLues().includes(cle) ? <span className="lue"><Coche /><span className="hors-ecran">, lue</span></span> : null);

export function CompteLues({ cles }: { cles: string[] }) {
  const lues = useLues(), n = cles.filter((c) => lues.includes(c)).length;
  return n ? <li><strong>{n}</strong> {n > 1 ? "lues" : "lue"}</li> : null;
}

export function AvanceeParcours({ cles, nom }: { cles: string[]; nom: string }) {
  const lues = useLues(), n = cles.filter((c) => lues.includes(c)).length;
  return <p className="avancee"><progress value={n} max={cles.length} aria-label={`Fiches lues, ${nom}`} /><span>{n === cles.length ? "Toutes les fiches sont lues" : `${n} sur ${cles.length} fiches lues`}</span></p>;
}

export function Bilan({ total }: { total: number }) {
  const lues = useLues().length, sues = useSues().length, n = dues(useRevision(), jour()).length;
  if (!lues && !sues && !n) return null;
  return (
    <p className="note bilan">Tu as lu {lues} {lues > 1 ? "fiches" : "fiche"} sur {total} et tu sais répondre à {sues} {sues > 1 ? "questions" : "question"}.{" "}
      {n > 0 && <Link href="/questions?revoir=1">{n} {n > 1 ? "questions à réviser" : "question à réviser"} aujourd'hui</Link>}</p>
  );
}
