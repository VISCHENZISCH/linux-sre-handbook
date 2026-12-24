// Lettrage dessiné pour OpenBook : larges lettres carrées, aucune police utilisée.
// Les deux « o » de Book sont les pages d'un livre ouvert, reliées par la tranche.
const trait = { fill: "none", stroke: "currentColor", strokeWidth: 11, strokeLinejoin: "round" as const };

const Open = () => (
  <g {...trait}>
    <path d="M28 12H64A20 20 0 0 1 84 32V50A20 20 0 0 1 64 70H28A20 20 0 0 1 8 50V32A20 20 0 0 1 28 12Z" />
    <path d="M104 94V30H150A14 14 0 0 1 164 44V56A14 14 0 0 1 150 70H104" />
    <path d="M184 50H244V44A14 14 0 0 0 230 30H198A14 14 0 0 0 184 44V56A14 14 0 0 0 198 70H242" />
    <path d="M264 75.5V30H308A14 14 0 0 1 322 44V75.5" />
  </g>
);
const Book = () => (
  <g {...trait}>
    <path d="M8 40H58A14 14 0 0 0 58 12H8V70H62A15 15 0 0 0 62 40" />
    <path className="logo-page" d="M172 40C163 32 153 30 142 30H114A14 14 0 0 0 100 44V56A14 14 0 0 0 114 70H142C153 70 163 72 172 80Z" />
    <path className="logo-page" d="M172 40C181 32 191 30 202 30H230A14 14 0 0 1 244 44V56A14 14 0 0 1 230 70H202C191 70 181 72 172 80Z" />
    <path d="M266 4V75.5M318 29L271 52L320 74" />
  </g>
);

export const Logo = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 668 100" role="img" aria-label="OpenBook"><Open /><g transform="translate(340 0)"><Book /></g></svg>
);
export const LogoOpen = () => <svg viewBox="0 0 330 100" aria-hidden="true"><Open /></svg>;
export const LogoBook = () => <svg viewBox="0 0 328 100" aria-hidden="true"><Book /></svg>;
