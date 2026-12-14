# Sidecause

## Status

This repository contains the development foundation and initial App Router shell for a public-facing Next.js application. Members can register and sign in with a display name, email address, and password. The approved product decisions are recorded in [docs/product-spec.md](docs/product-spec.md) and [docs/implementation-plan.md](docs/implementation-plan.md).

## Repository map

| Location                                          | Purpose                                                                         |
| ------------------------------------------------- | ------------------------------------------------------------------------------- |
| `app/`                                            | Next.js App Router shell: root layout, landing page, and global styles.         |
| `pages/`                                          | Unused; new application routes use the App Router only.                         |
| `prisma/`                                         | Prisma connection and migration configuration; no product schema or migrations. |
| `tests/unit/`, `tests/integration/`, `tests/e2e/` | Planned test locations; currently empty harnesses.                              |
| `scripts/smoke.sh`                                | Isolated PostgreSQL and AIStor infrastructure smoke test.                       |
| `Dockerfile`, `compose.yml`                       | Development container and local PostgreSQL/AIStor services.                     |
| `.github/workflows/`                              | Pull-request quality/security checks, CodeQL, and guarded release workflow.     |
| `.agents/skills/`                                 | Repository-local operating guidance for agents.                                 |
| `AGENTS.md`                                       | Project-specific human/agent contribution guidance.                             |

## Getting Started

1. Install [Git](https://git-scm.com/downloads), [Node.js 26.8.2](https://nodejs.org/en/download), and [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine with the Compose plugin). Node 26 is the project’s active-LTS line; npm 11 is bundled with it.
2. Copy the local configuration template. It contains only safe local service credentials. Generate a unique `AUTH_SECRET` for your local environment with `npx auth secret`, then keep it out of version control.

   ```sh
   cp .env.example .env
   ```

3. Install exact locked dependencies.

   ```sh
   npm ci
   ```

4. Start local PostgreSQL on host port `5433` and AIStor on `9000` (console `9001`). PostgreSQL listens on `5432` inside Compose; host port `5433` avoids collisions with other local databases.

   ```sh
   npm run docker:up
   ```

5. Apply the local database migrations and, if desired, insert three repeatable
   example bounties with local SVG pictures.

   ```sh
   npm run prisma:deploy
   npm run db:seed:examples
   ```

6. Run the available local checks.

   ```sh
   npm run verify
   npm run test:smoke
   ```

7. Stop services when finished. `docker:down` preserves local volumes; use `docker compose down --volumes` only when you intentionally want to discard local database and object-storage data.

   ```sh
   npm run docker:down
   ```

Start the app locally with `npm run dev`, and create a production build with `npm run build`. `npm run test:e2e` starts the local Next.js server automatically unless `PLAYWRIGHT_BASE_URL` points to an existing server. The browser tests use the local PostgreSQL configuration from `.env`, so start the services and apply migrations before running them. On Linux, install Chromium and its system libraries once with `npx playwright install --with-deps chromium`; on macOS or Windows, use `npx playwright install chromium`. The `app` Compose profile is intentionally not started by default; use `docker compose --profile app up --build` when you want to run the full local stack in containers.

To install dependencies, start local services, and launch the development server in one command, run:

```sh
./scripts/dev.sh
```

## Database migrations

Prisma is configured for PostgreSQL and reads `DATABASE_URL` from `.env`. The migrations create the account and bounty tables, including an optional picture reference on each bounty. Create and review a development migration with:

```sh
npm run prisma:migrate -- --name describe_the_change
```

Use `npm run prisma:deploy` to apply reviewed migrations to the local development database. For a remote deployment, run it only in a controlled workflow against the approved target—never against production from a workstation.

The production Docker image applies pending Prisma migrations using `DATABASE_URL` before starting Next.js. Review pending migrations before deploying a new image and grant the startup database user the permissions those migrations require. If a migration fails, the container exits before opening its HTTP port.

`npm run db:seed:examples` inserts or refreshes three local example bounties and a demo poster. It refuses database hosts other than localhost or the local Compose service, and can be rerun without duplicating the examples. `npm run db:reset-local:examples` is a separate local-only reset: it deletes every bounty and account in the configured local database, then recreates the synthetic poster and example bounties. It has the same local-host guard.

## CI and GitHub configuration

Pull requests run formatting, linting, TypeScript, the current Vitest coverage harness, Gitleaks, and CodeQL. The integration and Playwright suites are available locally; CI does not run them yet. Configure branch protection to require the completed checks and a review.

Dependabot checks npm, Docker, and GitHub Actions dependencies weekly. Releases are intentionally blocked until a container registry and managed container host are selected. Before enabling release publishing/deployment, create a protected GitHub `production` environment and supply `CONTAINER_REGISTRY_TOKEN`, `CLOUD_DEPLOY_CREDENTIALS`, `DATABASE_URL`, `OBJECT_STORAGE_*`, and `AUTH_*` as environment-scoped secrets.

## Troubleshooting

- **`npm ci` rejects the lockfile:** use Node `26.8.2` and npm 11, then retry without editing `package-lock.json`.
- **A local port is occupied:** free or remap host port `5433`, `9000`, or `9001` before starting Compose. Update `.env` if you remap a service used by application code.
- **Docker permission/daemon error:** start Docker Desktop (or the Docker daemon) and ensure your account can run `docker compose`.
- **Prisma reports `DATABASE_URL` missing:** copy `.env.example` to `.env`, then run the command from the repository root.

## Source references

The configuration follows the official [Next.js manual installation and linting guidance](https://nextjs.org/docs/app/getting-started/installation), [Next.js ESLint flat-config guidance](https://nextjs.org/docs/app/api-reference/config/eslint), [Prisma Migrate development/production workflow](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/development-and-production), [Vitest V8 coverage guide](https://vitest.dev/guide/coverage), and [Playwright installation guide](https://playwright.dev/docs/intro). AIStor is used locally because the current MinIO project advises it for maintained container security updates.
