# ---- Stage 1: install deps ----
FROM node:24-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev

# ---- Stage 2: runtime ----
FROM node:24-alpine
WORKDIR /app

# Apply latest Alpine security patches (Docker Scout hardening)
RUN apk update && apk upgrade --no-cache

# non-root user
RUN addgroup -g 1001 nodejs && adduser -S nodeuser -u 1001

COPY --from=deps /app/node_modules ./node_modules
COPY . .

USER nodeuser

EXPOSE 8000
ENV PORT=8000

CMD ["node", "server.js"]