# Schedula API (Express) + React Frontend multi-stage build.
FROM node:26-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend ./
RUN npm run build

FROM node:26-alpine AS deps
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev

FROM node:26-alpine
ENV NODE_ENV=production
WORKDIR /app

COPY --from=deps /app/backend/node_modules backend/node_modules
COPY backend backend
COPY --from=frontend-build /app/frontend/dist frontend/dist

USER node
EXPOSE 3000

# Liveness only: /api/healthz must not touch the database (keeps Neon scale-to-zero working).
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT:-3000}/api/healthz" >/dev/null || exit 1

CMD ["node", "backend/db-server.js"]
