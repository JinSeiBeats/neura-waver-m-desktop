---
name: crowds-up-fast
description: Quick-start for the crowds platform. Installs deps, checks env, verifies PostgreSQL, and starts the NestJS dev server in under 60 seconds.
user-invocable: true
allowed-tools:
  - Bash
  - Read
---

# Crowds Up Fast

Non-interactive quick-start for the crowds platform. Gets the dev server running fast.

## Usage
- `/crowds-up-fast` — Full quick-start
- `/crowds-up-fast --no-server` — Setup only, skip starting the dev server

## Steps (run sequentially, no prompts)

### Step 1: Verify Prerequisites

```bash
NODE_VER=$(node -v 2>/dev/null | sed 's/v//' | cut -d. -f1)
if [ -z "$NODE_VER" ] || [ "$NODE_VER" -lt 20 ]; then
  echo "FAIL: Node.js 20+ required (found: $(node -v 2>/dev/null || echo 'not installed'))"
  exit 1
fi
echo "Node.js: $(node -v) [OK]"
```

If Node check fails — STOP. Do not continue.

### Step 2: Install Dependencies

```bash
if [ ! -d "node_modules" ] || [ "package-lock.json" -nt "node_modules/.package-lock.json" ]; then
  echo "Installing dependencies..."
  npm install
else
  echo "Dependencies up to date."
fi
```

### Step 3: Check Environment File

```bash
if [ ! -f ".env" ] && [ ! -f ".env.local" ]; then
  if [ -f ".env.example" ]; then
    cp .env.example .env.local
    echo "Created .env.local from .env.example — fill in DATABASE_URL and E2B_API_KEY"
  else
    echo "WARN: No .env file found and no .env.example to copy from."
  fi
else
  echo "Env file: present [OK]"
fi
```

### Step 4: Verify PostgreSQL Connection

```bash
if npx drizzle-kit check 2>/dev/null | grep -q "OK\|No schema changes"; then
  echo "PostgreSQL: connected [OK]"
else
  echo "WARN: PostgreSQL connection failed — check DATABASE_URL in .env"
  echo "Continuing anyway (server will fail to start if DB is not reachable)"
fi
```

### Step 5: Run Pending Migrations

```bash
npx drizzle-kit migrate 2>&1 | tail -5
```

### Step 6: Start Dev Server

Print summary before starting (since `npm run start:dev` blocks):

```
Crowds platform ready! Starting NestJS dev server...

  API:       http://localhost:3000
  Socket.io: ws://localhost:3000
  Health:    http://localhost:3000/health

E2B sandboxes will connect on first execution request.
Tip: Run /crowds-doctor if something looks wrong.
```

Then run:
```bash
npm run start:dev
```

If `$ARGUMENTS` contains `--no-server`, skip this step and print:
"Environment ready. Run `npm run start:dev` to start the server."

## Arguments

`$ARGUMENTS` — Optional flags:
- `--no-server` — Skip starting the dev server
- No arguments — full quick-start including server
