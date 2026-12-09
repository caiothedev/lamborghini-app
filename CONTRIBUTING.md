# CONTRIBUTING - ᴇɴ

How to set up the environment, run the project and send changes.

## Requirements

- Node.js 22 (see `.nvmrc`) and npm 10
- Docker (optional, for the local PostgreSQL database)
- Expo Go or an Android/iOS emulator (for the mobile app)

## Setup

```bash
nvm use
npm install
cp apps/web/.env.example apps/web/.env
cp apps/mobile/.env.example apps/mobile/.env
docker compose up -d
npm run db:migrate --workspace lamborghini-web
npm run db:seed --workspace lamborghini-web
```

`npm install` also runs `prisma generate` for the web app.

The seed creates dealerships, events and a demo account (`demo@lamborghini.dev` / `Lamborghini2026`) with two vehicles. In production, set `AUTH_SECRET` in `.env` (generate it with `openssl rand -base64 32`).

## Commands

| Command                                        | Description                                      |
| ---------------------------------------------- | ------------------------------------------------ |
| `npm run dev`                                  | Runs web and mobile in parallel                  |
| `npm run dev:web`                              | Runs only the web app at `http://localhost:3000` |
| `npm run dev:mobile`                           | Runs only the Expo dev server                    |
| `npm run lint`                                 | Lints every workspace                            |
| `npm run typecheck`                            | Type checks every workspace                      |
| `npm run test`                                 | Runs every test suite                            |
| `npm run test:coverage`                        | Runs tests with coverage reports                 |
| `npm run build`                                | Builds every workspace                           |
| `npm run format`                               | Formats the code with Prettier                   |
| `npm run test:e2e --workspace lamborghini-web` | Runs the Playwright E2E tests                    |

## Tests

- Web and packages use **Vitest** (`*.test.ts` / `*.test.tsx` next to the code, or in `src/__tests__` in the web app).
- Mobile uses **Jest** with `jest-expo` and Testing Library. Mobile tests live in `src/__tests__` or next to components, never inside `src/app` (every file there becomes a route).
- Test descriptions are written in English and comments in Portuguese.
- E2E tests live in `apps/web/e2e` and use **Playwright**. Run the migrations and the seed first. Locally the dev server starts on port `3100` (or reuses one already running). To install the browser: `npx playwright install chromium`.

## Database

- Every change to `apps/web/prisma/schema.prisma` needs a migration: `npm run db:migrate --workspace lamborghini-web -- --name <name>`.
- CI applies all migrations to a clean PostgreSQL and fails when the schema has changes without a migration.

## Translations

- Every visible text comes from `@lamborghini/translations`. Add the key to **all** locales in `packages/translations/src/locales`. A test fails when the locales are out of sync.

## Pull requests

1. Create a branch from `main`.
2. Make sure `lint`, `typecheck`, `test` and `build` pass locally.
3. Fill in the pull request template checklist.

by caiothedev<br />
#contributing
