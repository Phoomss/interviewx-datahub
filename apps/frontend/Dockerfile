# syntax=docker/dockerfile:1
FROM oven/bun:1-alpine AS builder

WORKDIR /app
COPY package.json ./
COPY apps/frontend ./apps/frontend

RUN bun install --frozen-lockfile || bun install

WORKDIR /app/apps/frontend
ENV NEXT_TELEMETRY_DISABLED=1
ARG NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
RUN bun run build

FROM oven/bun:1-alpine AS runner
WORKDIR /app

RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/frontend/package.json ./apps/frontend/package.json
COPY --from=builder /app/apps/frontend/node_modules ./apps/frontend/node_modules
COPY --from=builder /app/apps/frontend/public ./apps/frontend/public
COPY --from=builder --chown=appuser:appgroup /app/apps/frontend/.next ./apps/frontend/.next
COPY --from=builder /app/apps/frontend/next.config.* ./apps/frontend/

WORKDIR /app/apps/frontend
USER appuser

EXPOSE 3000
ENV NODE_ENV=production \
    PORT=3000 \
    NEXT_TELEMETRY_DISABLED=1

CMD ["bun", "run", "start"]
