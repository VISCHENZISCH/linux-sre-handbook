<picture>
  <source media="(prefers-color-scheme: dark)" srcset="marque/logo-sombre.svg">
  <img src="marque/logo-clair.svg" alt="OpenBook" width="300">
</picture>

# OpenBook

Fiches courtes, questions d'entretien et jargon expliqué pour quatre métiers : DevOps et SRE, DevSecOps, SOC Analyst et programmation système.

## Lancer en local

Il faut Node.js 20.9 ou plus récent.

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000. `npm run build` vérifie les types, génère toutes les pages et pose la CSP.

## Tester

| Commande | Ce qu'elle vérifie |
| --- | --- |
| `npm run build && npm test` | Navigation, recherche, révision, mobile, contraste, liens, sécurité et lecture hors ligne |
| `npm run sources` | Les liens externes répondent encore |

GitHub Actions lance les tests à chaque push, et la vérification des sources chaque lundi.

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
- `app/illustrations/` : images des quatre domaines
- `components/Reseaux.tsx` : liens LinkedIn, GitHub et WhatsApp du pied de page
- `components/Sommaire.tsx` : sommaire d'une fiche, qui marque la partie en cours de lecture
- `components/ListeRefs.tsx` : longues listes de liens, repliées sur téléphone
- `marque/` : logo, photo de profil et bannières pour les réseaux
- `app/manifest.ts` : nom et icônes quand on ajoute le site à l'écran d'accueil
- `lib/progres.ts` et `lib/revision.ts` : fiches lues et révision espacée, gardées dans le navigateur
- `lib/site.ts` : adresse publique, titres et aperçus. `SITE_URL` remplace l'adresse fournie par Vercel
- `lib/apercu.tsx` : image affichée quand on partage un lien
- `public/sw.js` : lecture hors ligne
- `outils/csp.mjs` : autorise les scripts de chaque page par leur empreinte, après le build
- `tests/` : tests Playwright
- `next.config.ts` : en-têtes de sécurité et redirections des anciennes adresses `.html`

## Licences

Le code est sous licence MIT (`LICENSE`). Les textes de `content/`, les questions et le jargon sont sous licence CC BY 4.0 (`content/LICENSE`). Les logos restent à leurs propriétaires. Les polices de `lib/polices/` sont sous licence OFL.
