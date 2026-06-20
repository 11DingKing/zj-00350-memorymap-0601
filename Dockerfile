FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --omit=dev=false

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run client:build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3001

COPY package.json package-lock.json* ./
RUN npm install --omit=dev
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/api ./api
COPY --from=builder /app/shared ./shared
COPY --from=builder /app/public ./public
COPY --from=builder /app/data ./data
COPY tsconfig.json ./

RUN mkdir -p /app/data
VOLUME ["/app/data"]

EXPOSE 3001
CMD ["sh", "-c", "npx tsx api/db/init.ts && npx tsx api/db/seed.ts && node --import tsx/esm api/server.ts"]
