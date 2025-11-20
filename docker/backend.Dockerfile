FROM node:18-alpine AS builder
WORKDIR /app
COPY backend/package.json backend/pnpm-lock.yaml* ./
RUN corepack enable && pnpm install --frozen-lockfile
COPY backend ./backend
WORKDIR /app/backend
RUN pnpm prisma:generate && pnpm build

FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/backend/dist ./dist
COPY --from=builder /app/backend/node_modules ./node_modules
COPY backend/package.json ./package.json
COPY backend/.env.example ./.env.example
EXPOSE 4000
CMD ["node", "dist/index.js"]
