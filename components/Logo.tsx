// Lettrage dessiné pour OpenBook : aucune police n'est utilisée.
// Les deux « o » de Book sont les deux pages d'un livre ouvert, reliées par la tranche.
const pages = {
  gauche: "M430 60C423 49 412 44 401 44C386 44 377 54 377 69C377 84 386 93 401 93C412 93 423 95 430 104Z",
  droite: "M430 60C437 49 448 44 459 44C474 44 483 54 483 69C483 84 474 93 459 93C448 93 437 95 430 104Z",
};

export function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 588 134" role="img" aria-label="OpenBook">
      <g fill="none" stroke="currentColor" strokeWidth="16" strokeLinejoin="round">
        <path d="M45 16C73 16 81 29 81 54.5C81 80 73 93 45 93S9 80 9 54.5C9 29 17 16 45 16Z" />
        <path d="M112 68C112 53 121 44 135 44C151 44 160 53 160 68.5C160 84 151 93 135 93C121 93 112 84 112 68Z" />
        <path d="M188 76L237 64C235 51 226 44 213 44C197 44 187 53 187 68.5C187 84 198 93 214 93C224 93 231 90 237 83" strokeLinejoin="miter" />
        <path d="M268 101V67C268 52 277 44 290 44C304 44 312 52 312 67V101" />
        <path d="M337 16H355C368 16 374 23 374 34C374 45 367 52 355 52H337H358C372 52 380 60 380 72.5C380 85 372 93 358 93H337Z" strokeLinejoin="miter" />
      </g>
      {/* p : hampe coupée en marque-page */}
      <path fill="currentColor" d="M104 36H120V131L112 122L104 131Z" />
      <path fill="currentColor" d="M260 36H276V60H260Z" />
      <g stroke="currentColor" strokeWidth="14" strokeLinejoin="round" transform="translate(29 0)">
        <path className="logo-page" d={pages.gauche} />
        <path className="logo-page" d={pages.droite} />
      </g>
      <g fill="none" stroke="currentColor" strokeWidth="16">
        <path d="M538 8V101" />
        <path d="M572 40L543 69L575 101" strokeLinejoin="miter" />
      </g>
    </svg>
  );
}
