# syntax=docker/dockerfile:1.7

# ---- builder ----
FROM node:20-alpine AS builder
WORKDIR /app

# Install deps using package-lock for reproducible builds.
COPY package*.json ./
RUN npm ci

# Generate the Prisma Client against the schema (does NOT touch the DB).
COPY prisma ./prisma
RUN npx prisma generate

COPY src ./src

# ---- runtime ----
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    PORT=4000

# Tools needed by Prisma's native engine + healthchecks.
RUN apk add --no-cache openssl wget && \
    addgroup -S app && adduser -S app -G app

COPY --from=builder --chown=app:app /app/node_modules ./node_modules
COPY --from=builder --chown=app:app /app/prisma       ./prisma
COPY --from=builder --chown=app:app /app/src          ./src
COPY --from=builder --chown=app:app /app/package*.json ./

USER app

# Required at runtime:
#   DATABASE_URL  — e.g. file:/data/dev.db (mount /data) or postgres://...
#   JWT_SECRET    — strong random string
#   CORS_ORIGIN   — your frontend origin
EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:${PORT}/api/health || exit 1

# `migrate deploy` is migration-only (no prompts, no schema drift detection)
# and is the correct command for production.
CMD ["sh", "-c", "npx prisma migrate deploy && node src/index.js"]
