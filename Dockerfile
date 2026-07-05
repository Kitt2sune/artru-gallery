# Сборка Next.js (standalone)
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG FRONTEND_DOMAIN=artru.gallery
ARG BACKEND_DOMAIN=fitting.artru.gallery
ENV NEXT_TELEMETRY_DISABLED=1
ENV FRONTEND_DOMAIN=${FRONTEND_DOMAIN}
ENV BACKEND_DOMAIN=${BACKEND_DOMAIN}

RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=0
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN apk add --no-cache libc6-compat wget

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Инициализация БД при первом запуске
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/package-lock.json* ./
COPY --from=builder /app/drizzle.config.ts ./drizzle.config.ts
COPY --from=builder /app/lib ./lib
COPY --from=builder /app/scripts ./scripts
RUN npm install drizzle-kit tsx --no-save

COPY docker/entrypoint-web.sh /entrypoint-web.sh
RUN chmod +x /entrypoint-web.sh

RUN mkdir -p /app/data /app/public/uploads /app/data/fonts

EXPOSE 3000
ENTRYPOINT ["/entrypoint-web.sh"]
