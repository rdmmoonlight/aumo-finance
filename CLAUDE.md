# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Aumo Finance is an integrated accounting and financial information system (chart of accounts, general/adjusting/closing journals, general ledger, trial balances, worksheet, financial statements, accounting period management). Monorepo on branch `main`; documentation and code comments are in Indonesian.

| Folder                     | Purpose                                   | Stack                                                                 |
| -------------------------- | ----------------------------------------- | --------------------------------------------------------------------- |
| `backend/AumoBackend`      | REST API and accounting logic             | ASP.NET Core (.NET 10), EF Core, PostgreSQL (Neon)                    |
| `backend/AumoBackend.Test` | Unit and integration tests                | xunit, Testcontainers (PostgreSQL via Docker)                         |
| `frontend`                 | Web SPA (also packaged as Electron app)   | React 19, TypeScript, Vite, react-router 8, Redux Toolkit/RTK Query, Tailwind 4 |
| `archiver-service`         | Background archiver                       | C++20, CMake, libpqxx, Poco                                           |
| `docs`                     | Technical documentation                   | Markdown                                                              |

Production runs as a single container (`Dockerfile`, Render.com): Nginx on `:10000` serves the built SPA at `/` and proxies `/api`, `/health`, `/reference`, `/scalar`, `/openapi` to ASP.NET Core on `127.0.0.1:5000`. `supervisord.conf` manages dotnet, archiver, and nginx.

## Commands

Backend:

```bash
dotnet run --project backend/AumoBackend
dotnet build backend/AumoBackend
dotnet test backend/AumoBackend.Test/AumoBackend.Test.csproj   # requires Docker (Testcontainers)
```

Frontend (run from `frontend/`, uses pnpm):

```bash
pnpm install
pnpm dev             # Vite dev server
pnpm typecheck       # tsc --noEmit
pnpm lint            # oxlint
pnpm format:check    # prettier
pnpm build           # tsc --noEmit && vite build
pnpm test:e2e        # Playwright
pnpm api:generate    # regenerate RTK Query client from OpenAPI
pnpm electron:dev    # desktop shell
```

## Architecture

### Backend (`backend/AumoBackend`)

- Layers: `Controllers/` (thin, incl. `Controllers/Reports/`) → `Services/<Module>/` (business logic) → `Domain/` (pure rules) → `Data/` (`AppDbContext`). New controllers must not use `AppDbContext` directly.
- `Domain/` must not reference EF Core, ASP.NET, or DTOs.
- All routes are prefixed `/api/v1` by `ApiVersionPrefixConvention`; do not add the prefix in controller route attributes.
- All writes to `GeneralJournals` go through `IJournalPostingService` (checks active user-owned accounts, period lock by transaction date, balanced entry, transaction number). Do not write that table elsewhere.
- Account rules live only in `Domain/AccountType.cs`: seven categories with number ranges (Assets 100–199, Liabilities 200–299, Equity 300–399, OperatingIncome 400–499, OperatingExpenses 500–599, OtherIncome 600–799, OtherExpenses 800–999). Permanent = Assets/Liabilities/Equity; temporary = income and expense.
- Three separate trial balance tables (unadjusted, adjusted, post-closing) and two ledger tables (`GeneralLedgerPermanentAccounts`, `GeneralLedgerTemporaryAccounts`).
- Auth: cookie `AumoFinance.Session` (web), JWT Bearer, Google OAuth, ASP.NET Identity. Cookie is `SameSite=None` with `SecurePolicy=Always` (`Extensions/IdentityServiceExtensions.cs`), so login over plain HTTP will not persist the cookie.
- Redis is optional (`Redis:Url`, falls back to memory cache). Avatars are stored in Neon Bucket (S3-compatible) via `IAvatarStorage`.
- Connection strings must never be hardcoded; every `DbContext` reads `ConnectionStrings:DefaultConnection` from configuration.
- Database schema changes are applied manually via the Neon SQL Editor; put the SQL file in `backend/AumoBackend/Migrations/`.
- Code style is defined in `backend/AumoBackend/.editorconfig` (4 spaces, LF, file-scoped namespaces, `var`).

### Frontend (`frontend`)

- Entry `src/main.tsx`; routes in `src/router.tsx` (hash router under Electron). Features live in `src/features/<feature>/`.
- Import aliases `@/*` and `#/*` both map to `src/*`.
- API client is `src/lib/apiClient.ts`: relative paths in the browser (Nginx proxies to the backend); in Electron/SSR it uses `VITE_BACKEND_URL`, `VITE_WEB_API_URL`, or `VITE_INTERNAL_API_URL`. Only `VITE_`-prefixed variables are visible in the browser. Other known variables: `VITE_GOOGLE_CLIENT_ID`, `VITE_APP_VERSION`.
- `src/lib/generatedApi.ts` is generated; never edit by hand. `src/components/ui/` holds shadcn/radix components.

## Conventions

- Keep files under 200 lines (CI warns; exempt: `generatedApi.ts`, `Migrations/`, `components/ui/`, lockfiles, `*.md`).
- Do not change API behavior (responses, status codes, messages) without recording it in `docs/FASE-2-RAPIKAN-ASPNET-CORE.md` under "Catatan Perubahan Perilaku".
- Code changes are limited to `backend/` and `frontend/` unless asked otherwise.
- After fixing code: verify (backend `dotnet build`; frontend `pnpm typecheck` and `pnpm build`), then commit and push directly to `main` without asking for confirmation.
- Never commit secrets (tokens, keys, connection strings).
- CI workflows in `.github/workflows/`: `backend-test`, `dotnet`, `frontend`, `code-quality`, `cpp`, `check-file-length`, `release-electron`. Release versions use CalVer `yy.M.N`.

## Notes

`README.md` and `docs/PETA-REPO.md` are partly outdated (they mention `mobile/`, Rsbuild, TanStack Router). Current code has no `mobile/` folder, builds with Vite, and routes with react-router. When docs and code disagree, trust the code. See also `docs/IDENTITAS-REPO.md`, `docs/PETA-REPO.md`, `docs/FASE-2-RAPIKAN-ASPNET-CORE.md`.
