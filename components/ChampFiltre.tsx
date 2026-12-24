export const Loupe = () => <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="10.5" r="6.5" /><path d="m15.2 15.6 3.6 4.6" /></svg>;

// Le champ reste collé en haut sur mobile : si on filtre au milieu de la liste, on revient à son début.
const remonter = (champ: HTMLElement) => { const s = champ.closest(".section"); if (s && s.getBoundingClientRect().top < -80) s.scrollIntoView({ behavior: "instant" }); };

// Même barre que la recherche, pour filtrer la liste de la page. Toucher la loupe place le curseur dans le champ.
export const ChampFiltre = ({ q, setQ, texte }: { q: string; setQ: (q: string) => void; texte: string }) => (
  <label className="champ">
    <input type="search" value={q} onChange={(e) => { setQ(e.target.value); remonter(e.target); }} enterKeyHint="search" autoComplete="off" placeholder={texte} aria-label={texte} />
    <span className="champ-loupe"><Loupe /></span>
  </label>
);
