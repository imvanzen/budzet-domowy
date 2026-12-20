# Obraz aplikacji Budżet Domowy (Next.js, tryb standalone)

# 1. Zależności i budowanie
FROM node:22-alpine AS builder
WORKDIR /app
RUN npm install -g pnpm@10
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN pnpm install --frozen-lockfile
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm build

# 2. Obraz uruchomieniowy: sam serwer Next.js bez narzędzi deweloperskich
# Port 3000 jest wewnętrzny; na hoście docker-compose mapuje go na 127.0.0.1:18100
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
# Serwer nie potrzebuje menedżerów pakietów: mniejszy obraz i mniej kodu do aktualizacji
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
    /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /opt/yarn* /usr/local/bin/yarn*
COPY --from=builder /app/.next/standalone ./
# Tryb standalone nie kopiuje public/ (manifest PWA odwołuje się do ikon z public/icons)
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
