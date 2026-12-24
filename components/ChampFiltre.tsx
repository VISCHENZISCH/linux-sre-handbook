// Anneau épais et manche droit, d'une seule couleur.
export const Loupe = () => <svg className="trait-epais" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9.8" cy="9.8" r="7.4" /><path d="m14.6 14.6 7.4 7.4" /></svg>;

// Le champ reste collé en haut sur mobile : si on filtre au milieu de la liste, on revient à son début.
const remonter = (champ: HTMLElement) => { const s = champ.closest(".section"); if (s && s.getBoundingClientRect().top < -80) s.scrollIntoView({ behavior: "instant" }); };

// Même barre que la recherche, pour filtrer la liste de la page. Toucher la loupe place le curseur dans le champ.
export const ChampFiltre = ({ q, setQ, texte }: { q: string; setQ: (q: string) => void; texte: string }) => (
  <label className="champ">
    <input type="search" value={q} onChange={(e) => { setQ(e.target.value); remonter(e.target); }} enterKeyHint="search" autoComplete="off" placeholder={texte} aria-label={texte} />
    <span className="champ-loupe"><Loupe /></span>
  </label>
);
