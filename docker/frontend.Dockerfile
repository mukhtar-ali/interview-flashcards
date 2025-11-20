FROM node:18-alpine AS builder
WORKDIR /app
COPY frontend/package.json frontend/pnpm-lock.yaml* ./
RUN corepack enable && pnpm install --frozen-lockfile
COPY frontend ./frontend
WORKDIR /app/frontend
RUN pnpm build

FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/frontend/node_modules ./node_modules
COPY --from=builder /app/frontend/package.json ./package.json
COPY --from=builder /app/frontend/dist ./dist
EXPOSE 3000
CMD ["pnpm", "start"]
