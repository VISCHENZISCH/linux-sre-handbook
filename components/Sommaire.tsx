"use client";
import { useEffect, useRef, useState } from "react";

// Le sommaire suit la lecture : la partie affichée est marquée et, sur mobile, ramenée dans la bande.
export function Sommaire({ parties }: { parties: { id: string; titre: string }[] }) {
  const nav = useRef<HTMLElement>(null);
  const [actif, setActif] = useState("");
  useEffect(() => {
    let image = 0;
    const lire = () => {
      image = 0;
      const vu = parties.filter((p) => (document.getElementById(p.id)?.getBoundingClientRect().top ?? Infinity) < 190).at(-1);
      setActif(vu?.id ?? "");
    };
    const demander = () => { image ||= requestAnimationFrame(lire); };
    lire();
    addEventListener("scroll", demander, { passive: true });
    return () => { removeEventListener("scroll", demander); cancelAnimationFrame(image); };
  }, [parties]);
  useEffect(() => {
    const n = nav.current, a = n?.querySelector<HTMLElement>("[aria-current]");
    if (!n || n.scrollWidth <= n.clientWidth) return;
    n.scrollTo({ left: a ? a.offsetLeft - 20 : 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [actif]);
  return (
    <nav ref={nav} aria-label="Sommaire"><strong>Dans cette fiche</strong>
      {parties.map((p) => <a key={p.id} href={`#${p.id}`} aria-current={actif === p.id ? "location" : undefined}>{p.titre}</a>)}
    </nav>
  );
}
