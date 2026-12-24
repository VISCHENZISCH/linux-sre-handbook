import Link from "next/link";
export default function NotFound() {
  return <div className="cadre section"><h1>Cette page n'existe pas</h1><p className="chapeau">L'adresse a peut-être changé pendant la refonte. Cherche le sujet avec Ctrl K, ou repars de l'accueil.</p><Link className="bouton" href="/">Retour à l'accueil</Link></div>;
}
