# Docker Safety Rules

## Container Health Checks
- Every container in the Chrome pool must have a Docker health check defined
- Health check interval: 10s; timeout: 5s; retries: 3
- Containers that fail health checks must be removed from the pool before new work is assigned
- Never route tasks to a container whose health status is `unhealthy` or `starting`

## Pool Size Limits
- `maxPool` must never exceed 20 containers (system resource ceiling)
- `minPool` must not exceed 10 containers (leave headroom for other processes)
- Always validate pool config on startup — fail fast if limits are violated
- Pool size changes require a server restart; do not hot-patch pool limits at runtime

## Port Exposure
- Never expose Chrome's internal debug port (9222) externally
- Bind debug ports to `127.0.0.1` only: `"127.0.0.1:9222:9222"`
- The control plane (Express :3050) is the only externally accessible port
- Docker Compose `ports:` must not use bare port numbers (e.g., `"9222:9222"`) — always bind to loopback

## Graceful Shutdown
- On `SIGTERM`, drain the pool: wait for active tasks to finish (max 30s), then stop all containers
- Use `docker stop` (not `docker kill`) to allow containers to clean up
- Log which containers are stopped and whether they had active tasks
- Set `stop_grace_period: 35s` in Docker Compose to give the drain time to complete

## Orphan Cleanup
- On startup, scan for containers with the pool label that are not tracked in the pool registry
- Orphaned containers must be stopped and removed before the pool starts accepting work
- Run orphan cleanup as part of the health check cron (every 5 minutes)
- Never leave containers running without an owner process tracking them

## Image Management
- Always pin `browserless/chrome` to a specific version tag — never use `latest`
- Verify the image digest before starting the pool in production
- Pull images during deployment, not on-demand (avoids cold-start delays)
