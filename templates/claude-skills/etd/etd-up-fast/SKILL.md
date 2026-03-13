---
name: etd-up-fast
description: Quick-start for ETD (Ersatzteildrucken). Installs deps, sets up env, runs migrations, seeds demo data, and starts the dev server.
user_invocable: true
---

# ETD Up Fast

Get the marketplace running in ~60 seconds.

## Steps

```bash
# 1. Install dependencies
pnpm install

# 2. Copy env file if missing
[ -f .env.local ] || cp .env.example .env.local

# 3. Create file storage directory
mkdir -p data/uploads

# 4. Run database migrations
pnpm db:migrate

# 5. Seed demo data (materials, presets, test listings)
pnpm db:seed demo

# 6. Start dev server
pnpm dev
```

## First Run

After `pnpm dev` starts:

1. Open http://localhost:3000
2. Login via Logto (see `.env.example` for dev credentials)
3. Browse demo listings or create a new one (draft → listed flow)
4. Upload a `.stl` or `.3mf` file to test the model upload

## Common First-Run Issues

| Problem | Fix |
|---------|-----|
| `NEXTAUTH_SECRET` error | `openssl rand -base64 32` → add to `.env.local` |
| `FILE_STORAGE_PATH` missing | Add `FILE_STORAGE_PATH=./data/uploads` to `.env.local` |
| DB migration fails | Delete `data/etd.db` and re-run `pnpm db:migrate` |
| File upload 413 | Check `MAX_FILE_SIZE` in `src/lib/upload-config.ts` |
| Logto login fails | Verify `LOGTO_ISSUER` is a running Logto instance |

## Usage

```
/etd-up-fast
```
