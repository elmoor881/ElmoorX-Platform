# ElmoorX admin panel (Next.js, basePath=/admin)
# Build context: apps/admin  (Render rootDir: apps/admin)
FROM node:20-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:20-slim AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:20-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3001
COPY --from=builder /app ./
EXPOSE 3001
# unified edge server: same-origin /api + /rt proxying (see server.mjs) —
# no cross-origin CORS and no build-time NEXT_PUBLIC_* needed on Render
CMD ["sh", "-c", "node server.mjs"]
