# syntax=docker/dockerfile:1

FROM node:26.13.1-alpine3.23 AS base
WORKDIR /workspace
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS dependencies
COPY package.json package-lock.json ./
COPY prisma.config.ts ./
COPY prisma ./prisma
RUN DATABASE_URL=postgresql://sidecause:sidecause@localhost:5432/sidecause?schema=public npm ci

FROM dependencies AS development
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev"]

FROM dependencies AS build
COPY . .
# Next.js loads modules that initialize Prisma while collecting page data.
RUN DATABASE_URL=postgresql://localhost:5432/sidecause npm run build

FROM node:26.13.1-alpine3.23 AS production
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs
COPY --from=build --chown=nextjs:nodejs /workspace/package.json ./package.json
COPY --from=build --chown=nextjs:nodejs /workspace/package-lock.json ./package-lock.json
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
COPY --from=dependencies /workspace/node_modules/@prisma/engines ./node_modules/@prisma/engines
COPY --from=dependencies /workspace/prisma.config.ts ./prisma.config.ts
COPY --from=dependencies /workspace/prisma ./prisma
COPY --from=build --chown=nextjs:nodejs /workspace/.next ./.next
USER nextjs
EXPOSE 3000
CMD ["sh", "-c", "npm run prisma:deploy && exec ./node_modules/.bin/next start"]
