Docker emballe une application avec tout ce qu'il lui faut. L'image est le plan, le conteneur est ce qui tourne.

## Les commandes de tous les jours

```bash
docker build -t boutique:1.4 .
docker run -d --name boutique -p 127.0.0.1:8080:3000 boutique:1.4
docker logs -f boutique
docker exec -it boutique sh
docker system df             # où est passé mon disque ?
```

## Un Dockerfile qu'on peut mettre en production

```dockerfile Dockerfile
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/node_modules ./node_modules
USER node
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

- **Les dépendances avant le code.** Docker réutilise les couches inchangées, donc `npm ci` ne repart pas à chaque virgule modifiée.
- **Deux étapes.** Les outils de compilation restent dans la première, l'image finale est plus légère.
- **`USER node`.** Sinon, tout tourne en root.

Ajoute un `.dockerignore` avec `node_modules`, `.git` et `.env`. Sans lui, tes secrets peuvent finir dans l'image.

## Compose : attendre que la base soit prête

```yaml
services:
  api:
    build: .
    environment:
      DATABASE_URL: postgres://app:${DB_PASSWORD}@db:5432/boutique
    depends_on:
      db:
        condition: service_healthy
  db:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: boutique
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d boutique"]
      interval: 5s
      retries: 10
volumes:
  pgdata:
```

Un `depends_on` simple attend que le conteneur soit **lancé**, pas que PostgreSQL réponde. D'où le `healthcheck`.

Entre services, utilise le nom (`db`), jamais `localhost` : dans un conteneur, `localhost` désigne le conteneur lui-même.

## Une panne, pas à pas

Le conteneur tourne, le port est publié, et pourtant :

```bash
curl http://127.0.0.1:8080
```

```text
curl: (56) Recv failure: Connection reset by peer
```

Commence par vérifier qu'il tourne vraiment, puis demande où l'application écoute **dans** le conteneur :

```bash
docker ps -a --filter name=boutique
docker logs --tail 20 boutique
docker exec boutique netstat -tln
```

```text
Proto  Local Address      State
tcp    127.0.0.1:3000     LISTEN
```

Voilà le coupable. L'application n'accepte que les connexions venues de son propre conteneur. Or Docker arrive par l'interface réseau, de l'extérieur.

Fais-la écouter sur `0.0.0.0` à l'intérieur. C'est le `127.0.0.1:` devant `-p` qui protège ta machine, pas l'application.

Si le conteneur s'est arrêté, son code de sortie t'oriente :

| Code | Sens |
|---|---|
| `0` | Le programme a fini son travail. Un conteneur vit aussi longtemps que lui |
| `126` | Commande trouvée, mais pas exécutable |
| `127` | Commande introuvable dans l'image |
| `137` | Tué par `SIGKILL`, souvent faute de mémoire |
| `143` | Arrêt demandé par `SIGTERM` |

```bash
docker inspect -f '{{.State.ExitCode}} {{.State.OOMKilled}}' boutique
```

## Les erreurs fréquentes

- **Écrire des données dans le conteneur.** Elles partent avec `docker rm`. Mets-les dans un volume.
- **Lancer `docker compose down -v` par habitude.** Le `-v` supprime aussi les volumes nommés, donc ta base.
- **Passer de `postgres:17` à `18` en changeant le numéro.** Une version majeure ne lit pas les fichiers de la précédente : il faut migrer. L'image 18 attend aussi son volume sur `/var/lib/postgresql`, sans `/data`.
- **Écrire `CMD node index.js`.** Sans crochets, Docker passe par un shell, et le signal d'arrêt peut ne jamais atteindre ton programme. Au bout de 10 secondes, il est tué net.

## Exercice

Ce Dockerfile fonctionne. Trouve le problème de sécurité et la perte de temps.

```dockerfile Dockerfile
FROM node:24-alpine
WORKDIR /app
COPY . .
RUN npm ci
RUN rm .env
CMD ["node", "index.js"]
```

<details>
<summary>Voir la correction</summary>

**La sécurité.** `rm .env` ne retire rien de l'image. Chaque instruction ajoute une couche, et la couche du `COPY` contient toujours le fichier. Qui peut télécharger l'image peut le lire. Mets `.env` dans `.dockerignore`, donne les secrets au lancement, et **change ceux qui sont déjà partis**.

**Le temps.** `COPY . .` passe avant `npm ci`. Le moindre changement dans le code invalide le cache, et toutes les dépendances se réinstallent.

```dockerfile Dockerfile
FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
CMD ["node", "index.js"]
```

En prime, `USER node` évite de tourner en root.

</details>
