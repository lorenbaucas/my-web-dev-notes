FROM node:26-slim AS build
WORKDIR /app
# Node 26 ya no trae Corepack.
RUN npm install -g pnpm@12.31.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build

FROM node:26-slim
RUN npm install -g serve@14.2.8
COPY --from=build /app/dist /site
USER node
EXPOSE 3000
CMD ["serve", "--single", "/site", "--listen", "3000"]
