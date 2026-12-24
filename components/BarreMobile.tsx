import Link from "next/link";

const Icone = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const onglets = [
  ["/questions", "Questions", "M4 5h16v11.5h-8.5L7 20.5v-4H4zM8.5 9.2h7M8.5 12.4h4.5"],
  ["/jargon", "Jargon", "M12 6.5C10 5 7 4.5 3.5 4.7v13.6c3.5-.2 6.5.3 8.5 1.8 2-1.5 5-2 8.5-1.8V4.7C17 4.5 14 5 12 6.5zM12 6.5v13.6"],
  ["/parcours", "Parcours", "M8 19h8.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H16M5.5 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18.5 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"],
];

// Sur téléphone et tablette, la navigation est en bas, sous le pouce.
export const BarreMobile = ({ chemin, ici, menu, dansDomaine, onDomaines, onLien }: { chemin: string; ici: (u: string) => boolean; menu: boolean; dansDomaine: boolean; onDomaines: () => void; onLien: () => void }) => (
  <nav className="barre" aria-label="Navigation mobile">
    <Link href="/" onClick={onLien} className={chemin === "/" && !menu ? "ici" : ""} aria-current={chemin === "/" ? "page" : undefined}><Icone d="M4 10.7 12 4l8 6.7V20h-5.5v-5.5h-5V20H4z" />Accueil</Link>
    <button type="button" id="onglet-domaines" className={menu || dansDomaine ? "ici" : ""} aria-expanded={menu} aria-controls="menu" onClick={onDomaines}><Icone d={menu ? "M5.5 5.5l13 13M18.5 5.5l-13 13" : "M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z"} />Domaines</button>
    {onglets.map(([u, t, d]) => <Link key={u} href={u} onClick={onLien} className={ici(u) && !menu ? "ici" : ""} aria-current={ici(u) ? "page" : undefined}><Icone d={d} />{t}</Link>)}
  </nav>
);
