// Fonds de cartes dessinés en SVG : de grandes formes en dégradé, coupées par le bord. Purement décoratif.
// Les formes claires restent à droite ; le CSS assombrit le côté du texte (voir .affiche-motif).
const teintes = [["#083a24", "#0b4a2e"], ["#0a4d30", "#0d6340"], ["#0c6a41", "#138453"], ["#148a57", "#35b67b"], ["#2fae74", "#a5ecc6"]];

const dessins = {
  // Les pages d'un livre qui s'ouvrent en éventail
  pages: [-76, -51, -26, -1, 24].map((angle) => <rect key={angle} x="600" y="130" width="196" height="410" rx="34" transform={`rotate(${angle} 600 540)`} />),
  // Des bulles de discussion empilées, de la plus lointaine à la plus proche
  bulles: [[120, -130], [235, -35], [350, 60], [465, 155], [580, 250]].map(([x, y]) =>
    <path key={x} d={`M${x + 44} ${y}H900V${y + 175}H${x + 92}L${x + 20} ${y + 236}Q${x} ${y + 250} ${x} ${y + 224}V${y + 44}Q${x} ${y} ${x + 44} ${y}Z`} />),
  // Des marches qui montent, un drapeau sur la dernière
  marches: [0, 1, 2, 3, 4].map((n) => <path key={n} d={`M${220 + n * 118} 520V${470 - n * 58}H900V520Z${n === 4 ? "M738 238V112H747V238ZM747 114 798 136 747 158Z" : ""}`} />),
};

export function Motif({ nom }: { nom: keyof typeof dessins }) {
  return (
    <svg className="motif" viewBox="0 0 800 500" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">
      <defs>{teintes.map(([a, b], i) => <linearGradient key={a} id={`${nom}-${i}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>)}</defs>
      {dessins[nom].map((forme, i) => <g key={i} fill={`url(#${nom}-${i})`}>{forme}</g>)}
    </svg>
  );
}
