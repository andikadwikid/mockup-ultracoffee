# syntax=docker/dockerfile:1
#
# Membuat image produksi ULTRA COFFEE dalam tiga tahap.
# Hanya tahap terakhir yang dijalankan di server.

ARG NODE_VERSION=22

# ---------- Tahap 1: pasang dependency ----------
FROM node:${NODE_VERSION}-alpine AS deps
WORKDIR /app
# Salin file package dulu, supaya langkah ini dipakai ulang selama dependency tidak berubah.
COPY package.json package-lock.json ./
RUN npm ci

# ---------- Tahap 2: build aplikasi ----------
FROM node:${NODE_VERSION}-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build
# Buang paket yang hanya dipakai saat development.
RUN npm prune --omit=dev

# ---------- Tahap 3: image yang dijalankan ----------
FROM node:${NODE_VERSION}-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1

# "node" adalah user biasa bawaan image. Aplikasi tidak dijalankan sebagai root.
COPY --from=builder /app/package.json /app/next.config.ts ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/public ./public
COPY --from=builder --chown=node:node /app/.next ./.next

USER node
EXPOSE 3000

# Docker menandai container "unhealthy" kalau halaman depan tidak menjawab.
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:3000/ || exit 1

CMD ["node", "node_modules/next/dist/bin/next", "start", "-H", "0.0.0.0", "-p", "3000"]
