import Link from "next/link";
import { logosFiche } from "@/lib/logos";
import { EtatLue } from "./Lecture";
import { LogosTech } from "./LogoTech";

export const Carte = ({ lien, slug, titre, texte }: { lien: string; slug: string; titre: string; texte: string }) => (
  <li className="carte"><LogosTech noms={logosFiche(slug)} /><h3><Link href={lien}>{titre}</Link><EtatLue cle={lien.slice(1)} /></h3><p>{texte}</p></li>
);
