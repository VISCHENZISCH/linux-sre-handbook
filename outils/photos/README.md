# Images d'OpenBook

Ces images ne sont pas des photographies. Ce sont des scènes 3D originales, calculées avec Blender Cycles. Aucune photo ni marque tierce n'est utilisée.

```bash
python3.13 -m venv v && v/bin/pip install bpy==5.3.1
npm install --no-save playwright-core && mkdir -p tex && node textures.mjs   # utilise /usr/bin/google-chrome
v/bin/python scenes.py -- baie clair 1920 16 "$PWD/baie.png"
```

Le site utilise cinq images : `port`, `coffre`, `phare` et `puce` (une par domaine, dans `accueil.py`) et `livre` (dans `scenes.py`). Pour en recalculer une, supprime son PNG dans `~/.cache/openbook-rendu/final/`, ferme tes applications, puis lance par exemple `./finir.sh phare` : il vérifie la mémoire, calcule et réduit l'image. Compte quelques minutes par image.

Les filigranes de `app/filigranes/` (vagues et logos en haut des pages) viennent de `python3 filigranes.py`.

En 1920 px, prévois 6 Go de mémoire disponible : `baie`, la plus lourde, monte à environ 4 Go. En 2560 px, le débruitage dépasse 4 Go : calcule alors deux moitiés avec `MOITIE=g` puis `MOITIE=d` (fichiers `baie-g.png` et `baie-d.png`), et réunis-les avec `bash assembler.sh baie`.

Sujets : `baie`, `cables`, `cadenas`, `poste`, `carte`, `livre`. La variable `FILS` règle le nombre de fils de calcul (9 par défaut). Les fichiers de `public/photos/` sont ensuite réduits à 640, 1280 et 1920 px.
