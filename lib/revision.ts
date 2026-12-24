// Révision espacée des questions ratées. Une question ratée revient le lendemain, puis de plus en plus tard.
// Bien répondue à toutes les étapes, elle sort de la révision.
export type Suivi = { e: number; j: number }; // étape franchie, jour de la prochaine révision
export type Revision = Record<string, Suivi>;
export type Progres = { sues: string[]; revision: Revision };
export const etapes = [1, 3, 7, 16, 35];

export const jour = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
export const aRevoir = (r: Revision, id: string, j: number) => id in r && r[id].j <= j;
export const dues = (r: Revision, j: number) => Object.keys(r).filter((id) => r[id].j <= j);

const sans = (r: Revision, id: string): Revision => Object.fromEntries(Object.entries(r).filter(([k]) => k !== id));

export function repondre({ sues, revision }: Progres, id: string, su: boolean, j: number): Progres {
  const suivi = revision[id], due = aRevoir(revision, id, j), sue = sues.includes(id), autres = sues.filter((x) => x !== id);
  if (!su) return suivi && !sue && !due ? { sues: autres, revision: sans(revision, id) } : { sues: autres, revision: { ...revision, [id]: { e: 0, j: j + etapes[0] } } };
  // Un second appui sur « Je sais » annule la réponse
  if (sue && !due) return { sues: autres, revision: sans(revision, id) };
  const e = suivi ? suivi.e + 1 : etapes.length;
  return { sues: [...autres, id], revision: e < etapes.length ? { ...revision, [id]: { e, j: j + etapes[e] } } : sans(revision, id) };
}

export const dansCombien = (j: number, auj: number) => (j <= auj ? "aujourd'hui" : j === auj + 1 ? "demain" : `dans ${j - auj} jours`);
