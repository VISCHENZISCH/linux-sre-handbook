# OpenBook

Fiches courtes, questions d'entretien et jargon expliqué pour quatre métiers : DevOps et SRE, DevSecOps, SOC Analyst et programmation système.

## Lancer en local

Il faut Node.js 20.9 ou plus récent.

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000. `npm run build` vérifie les types et génère toutes les pages.

## Ajouter du contenu

| Pour ajouter | Modifier |
| --- | --- |
| Une fiche | Créer `content/fiches/<domaine>/<slug>.md`, puis la déclarer dans `lib/domaines.ts` |
| Une question | `lib/questions.ts` |
| Un terme | `lib/jargon.ts` |
| Une ressource | `lib/ressources.json` |
| Une étape de parcours | `app/parcours/page.tsx` |

La recherche, les compteurs et les sommaires se mettent à jour seuls.

## Structure

- `app/` : pages Next.js et styles (`globals.css`, couleurs en tête de fichier)
- `components/` : logo, en-tête, recherche, quiz, listes filtrables
- `content/fiches/` : texte des fiches, en Markdown ou en HTML pour celles de l'ancien site
- `public/illustrations/` : illustrations SVG originales
- `next.config.ts` : redirections des anciennes adresses `.html`
