---
globs: apps/worker/**
---

# Worker Service

## Worker Mode (`WORKER_MODE`)
- **`full`** (default, dev): All endpoints active — `/execute`, `/cancel`, `/deploy-monitor/fix`. Requires Claude CLI + auth tokens.
- **`monitor-only`** (production): Only read-only endpoints — `/health`, `/metrics`, `/logs`, `/deploy-monitor/status`, `/deploy-monitor/check`. Code execution endpoints return 403.
