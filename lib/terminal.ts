// Coloration des commandes : programme en bleu, action en jaune, objet en violet, le reste en clair.
// Exemple : kubectl (bleu) describe (jaune) pod (violet) <pod> (clair).
const echapper = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const span = (classe: string, s: string) => (classe ? `<span class="t-${classe}">${echapper(s)}</span>` : echapper(s));

const regles: [string, RegExp][] = [
  ["suite", /\\\n/y],
  ["ligne", /\n/y],
  ["espace", /[ \t]+/y],
  ["invite", /\(gdb\)/y],
  ["op", /&&|\|\||;|\||\$\(|\)|\d?>>?(?:&\d)?/y],
  ["chaine", /"(?:\\.|[^"\\])*"|'[^']*'/y],
  ["mot", /(?:<[\p{L}\w-]+>|\$(?!\()|[^\s;|&<>$()"'])+/uy],
  ["mot", /[^\n]/uy],
];

export function colorerTerminal(code: string) {
  let html = "", i = 0, rang = 0, colle = false; // rang : 0 programme attendu, 1 action, 2 objet, 3 le reste
  while (i < code.length) {
    const reste = code.slice(i);
    if (reste[0] === "#" && !colle) {
      const com = reste.split("\n", 1)[0];
      html += span("com", com); i += com.length; continue;
    }
    let genre = "", m = "";
    for (const [g, r] of regles) { r.lastIndex = i; const x = r.exec(code); if (x) { genre = g; m = x[0]; break; } }
    i += m.length;
    if (genre === "mot") {
      const simple = /^[a-z][a-z0-9-]*$/i.test(m);
      let c = "";
      if (colle) c = "";
      else if (rang === 0 && /^\w+=/.test(m)) c = "var";
      else if (rang === 0) { c = "cmd"; if (m !== "sudo") rang = 1; }
      else if (/^-/.test(m)) { c = "opt"; rang = 3; }
      else if (rang === 1 && simple) { c = "act"; rang = 2; }
      else if (rang === 2 && simple) { c = "obj"; rang = 3; }
      else rang = 3;
      html += span(c, m); colle = true; continue;
    }
    if (genre === "chaine") { html += span("str", m); if (rang) rang = 3; colle = true; continue; }
    if (genre === "ligne") rang = 0;
    if (genre === "op") rang = m === ")" || m.includes(">") ? 3 : 0;
    colle = false;
    html += genre === "op" || genre === "invite" ? span("op", m) : echapper(m);
  }
  return html;
}
