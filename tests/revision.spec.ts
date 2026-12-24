import { expect, test } from "@playwright/test";
import { dansCombien, dues, etapes, repondre, type Progres } from "../lib/revision";

const vide: Progres = { sues: [], revision: {} };

test("une question ratée revient le lendemain, puis de plus en plus tard", () => {
  let p = repondre(vide, "a", false, 100);
  expect(p).toEqual({ sues: [], revision: { a: { e: 0, j: 101 } } });
  const ecarts: number[] = [];
  for (let j = 101; "a" in p.revision; j = p.revision.a?.j) {
    expect(dues(p.revision, j)).toEqual(["a"]);
    p = repondre(p, "a", true, j);
    if (p.revision.a) ecarts.push(p.revision.a.j - j);
  }
  expect(ecarts).toEqual(etapes.slice(1));
  expect(p).toEqual({ sues: ["a"], revision: {} });
});

test("un nouvel échec repart de zéro", () => {
  const p = repondre({ sues: ["a"], revision: { a: { e: 3, j: 50 } } }, "a", false, 50);
  expect(p).toEqual({ sues: [], revision: { a: { e: 0, j: 51 } } });
});

test("une question sue du premier coup n'entre pas en révision", () => {
  expect(repondre(vide, "a", true, 10)).toEqual({ sues: ["a"], revision: {} });
});

test("un second appui annule la réponse", () => {
  for (const su of [true, false]) expect(repondre(repondre(vide, "a", su, 10), "a", su, 10)).toEqual(vide);
});

test("l'échéance se lit en français", () => {
  expect([10, 11, 13].map((j) => dansCombien(j, 10))).toEqual(["aujourd'hui", "demain", "dans 3 jours"]);
});
