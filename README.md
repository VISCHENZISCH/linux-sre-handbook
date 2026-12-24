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
| Un fichier de configuration de l'accueil | `lib/configs.ts`, avec le nom du bloc de code de la fiche |
| Une étape de parcours | `lib/parcours.ts` |

La recherche, les compteurs et les sommaires se mettent à jour seuls.

Pour afficher un nom de fichier au-dessus d'un bloc de code, écris-le après le langage :

    ```yaml deployment.yaml

## Structure

- `app/` : pages Next.js et styles (`globals.css`, couleurs en tête de fichier)
- `components/` : logo, en-tête, recherche, diagnostic, quiz, listes filtrables
- `content/fiches/` : texte des fiches, en Markdown
- `lib/code.ts` : coloration du code au build. Visual Studio 2026 Dark pour les fichiers de configuration, Vim pour le C, One Dark Pro Night Flat pour le reste
- `lib/terminal.ts` : couleurs des commandes. Programme en bleu, action en jaune, objet en violet
- `lib/themes/` : ces trois thèmes. Ceux de Visual Studio et de One Dark Pro sont sous licence MIT, jointe à côté
- `lib/logos.ts` et `public/logos/` : logos officiels des technologies, et la liste de ceux affichés pour chaque fiche. Fichiers tirés de Devicon (licence MIT) et de Simple Icons (CC0). Les marques appartiennent à leurs propriétaires
- `public/photos/` : images d'ambiance originales, de 640 à 1920 px de large
- `outils/photos/` : scènes Blender qui ont produit ces images
- `components/Reseaux.tsx` : liens LinkedIn, GitHub et WhatsApp du pied de page
- `components/BarreMobile.tsx` : navigation du bas sur téléphone et tablette
- `components/Sommaire.tsx` : sommaire d'une fiche, qui marque la partie en cours de lecture
- `components/ListeRefs.tsx` : longues listes de liens, repliées sur téléphone
- `app/manifest.ts` : nom et icônes quand on ajoute le site à l'écran d'accueil
- `next.config.ts` : redirections des anciennes adresses `.html`
