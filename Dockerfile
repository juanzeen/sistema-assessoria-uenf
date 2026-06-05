# === Estágio 1: Build ===
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
# Install ALL deps (including devDependencies) so vite and plugins are available
RUN npm ci --legacy-peer-deps
COPY . .
RUN npm run build

# === Estágio 2: Execução ===
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
COPY package*.json ./
# Only production deps in the final image
RUN npm ci --omit=dev --legacy-peer-deps

# Copy compiled output from builder
COPY --from=builder /app/dist ./dist

EXPOSE 8080

CMD ["node", "dist/index.js"]
