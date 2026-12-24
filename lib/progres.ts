"use client";
import { useSyncExternalStore } from "react";
import type { Revision } from "./revision";

// La progression reste dans le navigateur. Rien n'est envoyé.
const vus = new Map<string, { brut: string | null; valeur: unknown }>();
const lire = <T,>(cle: string, vide: T, valide: (v: unknown) => boolean): T => {
  let brut: string | null = null;
  try { brut = localStorage.getItem(cle); } catch {}
  const connu = vus.get(cle);
  if (connu && connu.brut === brut) return connu.valeur as T;
  let valeur = vide;
  try { const v = JSON.parse(brut ?? "null"); if (valide(v)) valeur = v; } catch {}
  vus.set(cle, { brut, valeur });
  return valeur;
};
const ecrire = (cle: string, v: unknown) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch {} dispatchEvent(new Event("progres")); };
const suivre = (f: () => void) => {
  addEventListener("progres", f); addEventListener("storage", f);
  return () => { removeEventListener("progres", f); removeEventListener("storage", f); };
};
const rien: string[] = [], sansRevision: Revision = {};
const estListe = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === "string");
const estRevision = (v: unknown) => !!v && typeof v === "object" && !Array.isArray(v) && Object.values(v).every((s) => Number.isFinite(s?.e) && Number.isFinite(s?.j));

const lues = () => lire("fiches-lues", rien, estListe), sues = () => lire("questions-sues", rien, estListe), revision = () => lire("revision", sansRevision, estRevision);
export const useLues = () => useSyncExternalStore(suivre, lues, () => rien);
export const useSues = () => useSyncExternalStore(suivre, sues, () => rien);
export const useRevision = () => useSyncExternalStore(suivre, revision, () => sansRevision);

export const basculerLue = (cle: string) => { const l = lues(); ecrire("fiches-lues", l.includes(cle) ? l.filter((x) => x !== cle) : [...l, cle]); };
export const enregistrer = (p: { sues: string[]; revision: Revision }) => { ecrire("questions-sues", p.sues); ecrire("revision", p.revision); };
