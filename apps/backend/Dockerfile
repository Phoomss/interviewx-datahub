# syntax=docker/dockerfile:1
FROM oven/bun:1-alpine AS builder

RUN apk add --no-cache openssl

WORKDIR /app
COPY package.json ./
COPY apps/backend ./apps/backend

RUN bun install --frozen-lockfile || bun install

WORKDIR /app/apps/backend
RUN bun run prisma:generate && bun run build

FROM oven/bun:1-alpine AS runner
WORKDIR /app

RUN apk add --no-cache openssl && \
    addgroup -S appgroup && adduser -S appuser -G appgroup

COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/backend/package.json ./apps/backend/package.json
COPY --from=builder /app/apps/backend/node_modules ./apps/backend/node_modules
COPY --from=builder /app/apps/backend/prisma ./apps/backend/prisma
COPY --from=builder /app/apps/backend/dist ./apps/backend/dist

WORKDIR /app/apps/backend
USER appuser

EXPOSE 4000
ENV NODE_ENV=production \
    PORT_BACKEND=4000

CMD ["sh", "-c", "bun run prisma:migrate:deploy && bun run start:prod"]
