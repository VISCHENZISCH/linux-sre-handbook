"use client";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent as Touche } from "react";
import type { Entree } from "@/app/recherche.json/route";
import { normal } from "@/lib/texte";

const Loupe = () => <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="10.5" r="6.5" /><path d="m15.2 15.6 3.6 4.6" /></svg>;

export function BoutonRecherche({ children, q = "", className, label }: { children: React.ReactNode; q?: string; className?: string; label?: string }) {
  return <button type="button" className={className} aria-label={label} onClick={() => dispatchEvent(new CustomEvent("ouvrir-recherche", { detail: q }))}>{children}</button>;
}

// L'index se charge une seule fois, au premier usage, et sert à l'accueil comme à la fenêtre.
let chargement: Promise<Entree[]> | null = null;
const charger = () => (chargement ??= fetch("/recherche.json").then((r) => { if (!r.ok) throw new Error(); return r.json(); }).catch((e) => { chargement = null; throw e; }));

function chercher(index: Entree[], q: string) {
  const mots = normal(q).split(/\s+/).filter(Boolean);
  if (!mots.length) return [];
  return index
    .map((e) => {
      const t = normal(e.t), s = normal(e.s), tout = `${t} ${s} ${normal(e.m ?? "")}`;
      if (!mots.every((m) => tout.includes(m))) return { e, p: 0 };
      return { e, p: 1 + mots.reduce((n, m) => n + (t.startsWith(m) ? 6 : t.includes(m) ? 4 : s.includes(m) ? 1 : 0), 0) + (e.k === "Fiche" ? 3 : 0) };
    })
    .filter((r) => r.p).sort((a, b) => b.p - a.p).slice(0, 12).map((r) => r.e);
}

// Met en gras les mots tapés, sans tenir compte des accents.
function Surligne({ texte, q }: { texte: string; q: string }) {
  const mots = normal(q).split(/\s+/).filter(Boolean), plat = normal(texte);
  if (plat.length !== texte.length) return texte;
  const marques = Array<boolean>(texte.length).fill(false);
  for (const m of mots) for (let i = plat.indexOf(m); i >= 0; i = plat.indexOf(m, i + m.length)) marques.fill(true, i, i + m.length);
  const bouts: { t: string; m: boolean }[] = [];
  [...Array(texte.length).keys()].forEach((i) => { const d = bouts.at(-1); if (d && d.m === marques[i]) d.t += texte[i]; else bouts.push({ t: texte[i], m: marques[i] }); });
  return bouts.map((b, i) => (b.m ? <mark key={i}>{b.t}</mark> : b.t));
}

type Props = { q: string; setQ: (q: string) => void; invite?: string; auto?: boolean; onFocus?: () => void; onQuitter: () => void };

// Le champ et sa liste : les résultats changent à chaque lettre.
export function ChampRecherche({ q, setQ, invite = "Rechercher…", auto, onFocus, onQuitter }: Props) {
  const router = useRouter();
  const id = useId();
  const [index, setIndex] = useState<Entree[] | null>(null);
  const [erreur, setErreur] = useState(false);
  const [n, setN] = useState(0);
  const preparer = () => { charger().then((i) => { setIndex(i); setErreur(false); }).catch(() => setErreur(true)); };
  useEffect(() => { if (q && !index) preparer(); }, [q, index]);
  const resultats = useMemo(() => (index ? chercher(index, q) : []), [q, index]);
  const aller = (u: string) => { onQuitter(); router.push(u); };
  const bouger = (i: number) => { setN(i); document.getElementById(`${id}-${i}`)?.scrollIntoView({ block: "nearest" }); };
  const touche = (e: Touche) => {
    if (e.key === "Escape") { e.preventDefault(); onQuitter(); }
    if (e.key === "ArrowDown" && resultats.length) { e.preventDefault(); bouger((n + 1) % resultats.length); }
    if (e.key === "ArrowUp" && resultats.length) { e.preventDefault(); bouger((n - 1 + resultats.length) % resultats.length); }
    if (e.key === "Enter" && !e.nativeEvent.isComposing && resultats[n]) { e.preventDefault(); aller(resultats[n].u); }
  };
  const message = !q.trim() ? "" : erreur ? "La recherche n'a pas pu se charger. Vérifie ta connexion, puis tape une autre lettre."
    : !index ? "Chargement…" : !resultats.length ? `Rien pour « ${q} ». Essaie un seul mot, ou le terme anglais.` : "";
  return (
    <>
      <div className="champ">
        <input autoFocus={auto} type="search" value={q} placeholder={invite} enterKeyHint="go" autoComplete="off" aria-label="Rechercher dans OpenBook"
          role="combobox" aria-expanded={resultats.length > 0} aria-controls={`${id}-liste`} aria-autocomplete="list" aria-activedescendant={resultats[n] ? `${id}-${n}` : undefined}
          onFocus={() => { preparer(); onFocus?.(); }} onChange={(e) => { setQ(e.target.value); setN(0); if (erreur) preparer(); }} onKeyDown={touche} />
        <button type="button" aria-label="Ouvrir le résultat choisi" onClick={() => resultats[n] && aller(resultats[n].u)}><Loupe /></button>
      </div>
      <div className="resultats" hidden={!q.trim()}>
        <p className="vide" role="status">{message || <span className="hors-ecran">{resultats.length} résultats</span>}</p>
        <ul id={`${id}-liste`} role="listbox" aria-label="Résultats">
          {resultats.map((r, i) => (
            <li key={r.u + r.t} id={`${id}-${i}`} role="option" aria-selected={i === n}>
              <a href={r.u} tabIndex={-1} className={i === n ? "choisi" : ""} onMouseMove={() => i !== n && setN(i)}
                onClick={(e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); aller(r.u); }}>
                <span><strong><Surligne texte={r.t} q={q} /></strong><small>{r.s}</small></span><em>{r.k}</em>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

export function Recherche() {
  const boite = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState("");
  useEffect(() => {
    const ouvrir = (texte = "") => { setQ(texte); if (!boite.current?.open) boite.current?.showModal(); };
    const evt = (e: Event) => ouvrir((e as CustomEvent<string>).detail ?? "");
    const touche = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); ouvrir(); }
    };
    addEventListener("ouvrir-recherche", evt);
    addEventListener("keydown", touche);
    return () => { removeEventListener("ouvrir-recherche", evt); removeEventListener("keydown", touche); };
  }, []);
  const fermer = () => boite.current?.close();
  return (
    <dialog ref={boite} className="recherche" aria-label="Recherche" onClick={(e) => e.target === boite.current && fermer()}>
      <div className="recherche-corps">
        <ChampRecherche q={q} setQ={setQ} auto onQuitter={fermer} />
        {!q.trim() && <p className="vide">Essaie « 137 », « phishing », « deadlock » ou « MCP ».</p>}
        <button type="button" className="fermer" onClick={fermer}>Fermer</button>
      </div>
    </dialog>
  );
}
