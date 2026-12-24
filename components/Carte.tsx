import Link from "next/link";

export function Carte({ lien, titre, texte }: { lien: string; titre: string; texte: string }) {
  return (
    <li className="carte">
      <div>
        <h3><Link href={lien}>{titre}</Link></h3>
        <p>{texte}</p>
        <div className="carte-bas"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6" /></svg></div>
      </div>
    </li>
  );
}
