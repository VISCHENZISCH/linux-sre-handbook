Scènes 3D d'OpenBook. À lancer dans un dossier à part, avec Google Chrome installé :

    npm i three esbuild playwright-core
    npx esbuild scene.js --bundle --outfile=out.js
    node rendre.mjs 3840 200 sortie boucle:clair boucle:sombre cadenas:clair

Les deux nombres sont la largeur en pixels et le nombre de passes (plus il y en a, plus les ombres sont douces).
