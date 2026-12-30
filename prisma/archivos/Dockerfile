FROM node:26-slim
WORKDIR /app
RUN npm install -g pnpm@12.31.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
ENV NODE_ENV=production
USER node
EXPOSE 3001
# Aplica las migraciones pendientes y arranca. Node ejecuta TypeScript sin compilar.
CMD ["sh", "-c", "node_modules/.bin/prisma db migrate --db \"$DATABASE_URL\" && node src/index.ts"]
