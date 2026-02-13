FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app

# Install dependencies
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml* .npmrc ./
COPY packages/sim/package.json ./packages/sim/
COPY packages/database/package.json ./packages/database/
COPY apps/api/package.json ./apps/api/
RUN pnpm install --frozen-lockfile || pnpm install

# Copy source
COPY packages/sim/ ./packages/sim/
COPY packages/database/ ./packages/database/
COPY apps/api/ ./apps/api/
COPY tsconfig.base.json ./

# Generate Prisma client
RUN pnpm --filter @metro/database db:generate

# Build
RUN pnpm --filter @metro/sim build
RUN pnpm --filter @metro/api build

EXPOSE 2701
CMD ["node", "apps/api/dist/main.js"]
