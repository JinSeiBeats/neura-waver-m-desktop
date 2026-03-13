---
name: admin-up-fast
description: Quick-start for the admin panel. Installs deps, sets up env, runs migrations, and starts the dev server.
user_invocable: true
---

# Admin Up Fast

Get the admin panel running in ~60 seconds.

## Steps

```bash
# 1. Install dependencies
pnpm install

# 2. Copy env file if missing
[ -f .env.local ] || cp .env.example .env.local

# 3. Run database migrations
pnpm db:migrate

# 4. Seed roles and default admin user (dev only)
pnpm db:seed

# 5. Start dev server
pnpm dev
```

## First Login

After `pnpm dev` starts:

1. Open http://localhost:3000
2. You will be redirected to the Logto login page
3. Use the seeded admin credentials (see `.env.example` or `scripts/seed.ts` for defaults)
4. On first login you will land on the dashboard — widgets load lazily

## Common First-Run Issues

| Problem | Fix |
|---------|-----|
| `NEXTAUTH_SECRET` error | Add a random secret to `.env.local`: `openssl rand -base64 32` |
| Logto unreachable | Check `LOGTO_ISSUER` in `.env.local` — must be a running Logto instance |
| DB migration fails | Delete the DB file and re-run `pnpm db:migrate` |
| Port 3000 in use | Set `PORT=3001` in `.env.local` |

## Usage

```
/admin-up-fast
```
