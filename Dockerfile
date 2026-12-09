FROM node:22 AS client-builder

WORKDIR /app/client

COPY client/package*.json ./

RUN npm ci

COPY client/ ./

RUN npm run build

FROM node:22 AS api-builder

WORKDIR /app/api

COPY api/package*.json ./

RUN npm ci

COPY api/ ./

RUN npm run build


FROM node:22-slim AS production

WORKDIR /app

COPY api/package*.json ./

RUN npm ci --omit=dev

COPY --from=api-builder /app/api/dist ./dist
COPY --from=client-builder /app/client/dist ./public


EXPOSE 5000

USER node

CMD ["node", "dist/server.js"]

