# ElmoorX web platform (Next.js + unified edge proxy)
# Build context: apps/web  (Render rootDir: apps/web)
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
ENV PORT=3000
ENV BACKEND_URL=http://backend:4000
ENV ADMIN_URL=http://admin:3001
ENV ENGINE_URL=http://notif-engine:4001
COPY --from=builder /app ./
EXPOSE 3000
CMD ["node", "server.mjs"]
