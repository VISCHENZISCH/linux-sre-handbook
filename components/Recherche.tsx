"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Entree } from "@/app/recherche.json/route";
import { normal } from "@/lib/texte";

export function BoutonRecherche({ children, q = "", className }: { children: React.ReactNode; q?: string; className?: string }) {
  return <button type="button" className={className} onClick={() => dispatchEvent(new CustomEvent("ouvrir-recherche", { detail: q }))}>{children}</button>;
}

export function Recherche() {
  const boite = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [index, setIndex] = useState<Entree[] | null>(null);
  const [erreur, setErreur] = useState(false);
  const [q, setQ] = useState("");
  const [n, setN] = useState(0);

  useEffect(() => {
    const ouvrir = (texte = "") => {
      setQ(texte); setN(0); setErreur(false);
      if (!boite.current?.open) boite.current?.showModal();
      setIndex((i) => {
        if (!i) fetch("/recherche.json").then((r) => { if (!r.ok) throw new Error(); return r.json(); }).then(setIndex).catch(() => setErreur(true));
        return i;
      });
    };
    const evt = (e: Event) => ouvrir((e as CustomEvent<string>).detail ?? "");
    const touche = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); ouvrir(); }
    };
    addEventListener("ouvrir-recherche", evt);
    addEventListener("keydown", touche);
    return () => { removeEventListener("ouvrir-recherche", evt); removeEventListener("keydown", touche); };
  }, []);

  const resultats = useMemo(() => {
    const mots = normal(q).split(/\s+/).filter(Boolean);
    if (!mots.length || !index) return [];
    return index
      .map((e) => {
        const t = normal(e.t), tout = `${t} ${normal(e.s)} ${normal(e.m ?? "")}`;
        if (!mots.every((m) => tout.includes(m))) return { e, p: 0 };
        return { e, p: 1 + mots.reduce((s, m) => s + (t.startsWith(m) ? 6 : t.includes(m) ? 4 : normal(e.s).includes(m) ? 1 : 0), 0) + (e.k === "Fiche" ? 1 : 0) };
      })
      .filter((r) => r.p).sort((a, b) => b.p - a.p).slice(0, 12).map((r) => r.e);
  }, [q, index]);

  const aller = (u: string) => { boite.current?.close(); router.push(u); };
  return (
    <dialog ref={boite} className="recherche" aria-label="Recherche" onClick={(e) => e.target === boite.current && boite.current.close()}>
      <div className="recherche-corps">
        <div className="recherche-champ">
          <input autoFocus type="search" value={q} aria-label="Rechercher dans OpenBook" placeholder="Un terme, une erreur, une question"
            onChange={(e) => { setQ(e.target.value); setN(0); }}
            onKeyDown={(e) => {
              if (e.key === "Escape") { e.preventDefault(); boite.current?.close(); }
              if (e.key === "ArrowDown") { e.preventDefault(); setN((x) => Math.min(x + 1, resultats.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setN((x) => Math.max(x - 1, 0)); }
              if (e.key === "Enter" && resultats[n]) aller(resultats[n].u);
            }} />
          <button type="button" onClick={() => boite.current?.close()}>Fermer</button>
        </div>
        <div aria-live="polite">
          {erreur && <p className="vide">La recherche n'a pas pu se charger. Vérifie ta connexion, puis rouvre cette fenêtre.</p>}
          {!erreur && !q && <p className="vide">Essaie « 137 », « phishing », « deadlock » ou « MCP ».</p>}
          {!erreur && q && index && !resultats.length && <p className="vide">Rien pour « {q} ». Essaie un seul mot, ou le terme anglais.</p>}
        </div>
        <ul>
          {resultats.map((r, i) => (
            <li key={r.u + r.t}>
              <a href={r.u} className={i === n ? "choisi" : ""} onMouseEnter={() => setN(i)}
                onClick={(e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); aller(r.u); }}>
                <span><strong>{r.t}</strong><small>{r.s}</small></span><em>{r.k}</em>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
