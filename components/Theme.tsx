"use client";

const changerTheme = () => {
  const r = document.documentElement;
  const suivant = r.dataset.theme === "dark" ? "light" : "dark";
  const changer = () => { r.dataset.theme = suivant; };
  if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(changer); else changer();
  try { localStorage.setItem("theme", suivant); } catch {}
};

export const BoutonTheme = () => (
  <button type="button" className="theme" onClick={changerTheme}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" /></svg>Changer de thème
  </button>
);
