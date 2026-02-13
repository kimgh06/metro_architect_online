FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app

# Install dependencies
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml* .npmrc ./
COPY packages/sim/package.json ./packages/sim/
COPY apps/web/package.json ./apps/web/
RUN pnpm install --frozen-lockfile || pnpm install

# Copy source
COPY packages/sim/ ./packages/sim/
COPY apps/web/ ./apps/web/
COPY tsconfig.base.json ./

# Build
RUN pnpm --filter @metro/sim build
RUN pnpm --filter @metro/web build

EXPOSE 2700
CMD ["pnpm", "--filter", "@metro/web", "start"]
