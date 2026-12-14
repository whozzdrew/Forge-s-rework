FROM node:22-bookworm-slim AS base
WORKDIR /app

# Install native build tools for better-sqlite3
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci && npm rebuild better-sqlite3

COPY . .
RUN npm run build

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

# Persist SQLite DB and uploaded files via volumes
VOLUME ["/app/data", "/app/storage"]

CMD ["npm", "run", "start"]
