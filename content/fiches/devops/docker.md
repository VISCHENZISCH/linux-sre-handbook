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
