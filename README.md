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
| Une source de fiche | `lib/sources.json`, puis la relier dans `lib/sources.ts` |
| Une ressource | `lib/ressources.json` |
| Une erreur de l'accueil | `lib/erreurs.ts` |
| Une étape de parcours | `lib/parcours.ts` |

La recherche, les compteurs et les sommaires se mettent à jour seuls.

## Structure

- `app/` : pages Next.js et styles (`globals.css`, couleurs en tête de fichier)
- `components/` : logo, en-tête, recherche, diagnostic, quiz, listes filtrables
- `content/fiches/` : texte des fiches, en Markdown
- `public/rendus/` : objets 3D originaux, un par thème, de 640 à 3840 px de large
- `outils/rendus/` : scènes Three.js qui ont produit ces images
- `next.config.ts` : redirections des anciennes adresses `.html`
