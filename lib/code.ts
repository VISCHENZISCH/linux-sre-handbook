import "server-only";
import { iconesCopier, iconeTerminal } from "./icones";
import { colorerTerminal } from "./terminal";
import { createHighlighterCoreSync, type ThemeRegistration } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import c from "shiki/langs/c.mjs";
import docker from "shiki/langs/docker.mjs";
import hcl from "shiki/langs/hcl.mjs";
import ini from "shiki/langs/ini.mjs";
import python from "shiki/langs/python.mjs";
import sql from "shiki/langs/sql.mjs";
import yaml from "shiki/langs/yaml.mjs";
import oneDark from "./themes/one-dark-pro-night-flat.json";
import vim from "./themes/vim.json";
import vs2026 from "./themes/visual-studio-2026-dark.json";

const noms: Record<string, string> = { c: "C", dockerfile: "Dockerfile", hcl: "HCL", ini: "INI", python: "Python", sql: "SQL", yaml: "YAML", text: "Texte" };
const themes = { onedark: oneDark, vim, vs: vs2026 };
export type Editeur = keyof typeof themes | "term";

// Commandes : couleurs du terminal. Fichiers de configuration : Visual Studio 2026 Dark. C et programmation système : Vim. Le reste : One Dark Pro Night Flat.
const choisir = (lang: string, systeme: boolean): Editeur =>
  lang === "bash" ? "term" : ["yaml", "dockerfile", "hcl", "ini"].includes(lang) ? "vs" : lang === "c" || systeme ? "vim" : "onedark";

const coloriste = createHighlighterCoreSync({
  themes: Object.values(themes) as unknown as ThemeRegistration[],
  langs: [c, docker, hcl, ini, python, sql, yaml],
  engine: createJavaScriptRegexEngine(),
});
const echapper = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Colore le code au moment du build : le navigateur ne reçoit que du HTML.
export function colorer(code: string, lang = "text", systeme = false) {
  const editeur = choisir(lang, systeme);
  if (editeur === "term") return colorerTerminal(code);
  return coloriste.codeToHtml(code, { lang, theme: themes[editeur].name, structure: "inline" }).replace(/<br>/g, "\n");
}

// « ```yaml deployment.yaml » affiche le nom du fichier dans la barre du bloc.
export function blocDeCode(code: string, info = "text", systeme = false) {
  const [lang, ...reste] = info.split(" ");
  const nom = reste.join(" "), titre = !nom && lang === "bash" ? iconeTerminal : echapper(nom || noms[lang] || lang), editeur = choisir(lang, systeme), lignes = code.split("\n").length;
  const numeros = !["onedark", "term"].includes(editeur) && lang !== "text" && lignes > 3
    ? `<span class="numeros" aria-hidden="true">${Array.from({ length: lignes }, (_, n) => n + 1).join("\n")}</span>` : "";
  return `<figure class="code ${editeur}"><figcaption><span>${titre}</span><button type="button" class="copier" aria-label="Copier" title="Copier">${iconesCopier}</button></figcaption><pre tabindex="0">${numeros}<code>${colorer(code, lang, systeme)}</code></pre></figure>`;
}
