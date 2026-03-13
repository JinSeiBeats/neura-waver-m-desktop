import { header, c, jsonOutput } from '../../_shared/utils.js'
import { discoverServices } from './discover-services.js'

/**
 * HTTP health checks against discovered Railway services.
 * Uses ecosystem.json healthUrls when available, falls back to discovery.
 */
export async function healthCheck(repos, opts) {
  header('Railway Health Check')

  const results = []

  for (const repo of repos) {
    const services = discoverServices(repo)
    if (services.length === 0) continue

    console.log(`\n  ${c.bold}${repo.name}${c.reset} ${c.dim}(${repo.ecosystem}, ${services.length} services)${c.reset}`)

    // Check for custom healthUrls in repo config
    const healthUrls = repo.healthUrls || {}

    for (const service of services) {
      const url = healthUrls[service.name] || healthUrls[service.path]

      if (!url) {
        console.log(`    ${c.dim}◌ ${service.name}: no health URL configured${c.reset}`)
        results.push({
          repo: repo.name,
          service: service.name,
          status: 'unconfigured',
          detail: 'No health URL in ecosystem.json. Add healthUrls to repo config.',
        })
        continue
      }

      // Perform health check
      const result = await checkUrl(url, service.name)
      results.push({
        repo: repo.name,
        service: service.name,
        ...result,
      })

      if (result.status === 'healthy') {
        console.log(`    ${c.green}✓${c.reset} ${service.name}: ${result.statusCode} ${c.dim}(${result.responseMs}ms)${c.reset}`)
      } else if (result.status === 'unhealthy') {
        console.log(`    ${c.red}✗${c.reset} ${service.name}: ${result.statusCode} ${c.dim}(${result.responseMs}ms)${c.reset}`)
      } else {
        console.log(`    ${c.red}✗${c.reset} ${service.name}: ${result.error}`)
      }
    }
  }

  // Summary
  const healthy = results.filter(r => r.status === 'healthy').length
  const unhealthy = results.filter(r => r.status === 'unhealthy' || r.status === 'error').length
  const unconfigured = results.filter(r => r.status === 'unconfigured').length

  console.log(`\n  ${c.bold}Summary:${c.reset}`)
  if (healthy > 0) console.log(`    ${c.green}${healthy} healthy${c.reset}`)
  if (unhealthy > 0) console.log(`    ${c.red}${unhealthy} unhealthy${c.reset}`)
  if (unconfigured > 0) console.log(`    ${c.dim}${unconfigured} unconfigured${c.reset}`)

  if (unconfigured > 0) {
    console.log(`\n  ${c.dim}Tip: Add healthUrls to ecosystem.json repo entries to enable live health checks.${c.reset}`)
    console.log(`  ${c.dim}Example: "healthUrls": { "app-name": "https://app.railway.app/api/health" }${c.reset}`)
  }

  if (opts.json) jsonOutput(results)
  return results
}

async function checkUrl(url, serviceName) {
  const start = Date.now()
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10000)

    const response = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'mw-railway-health/0.1.0' },
    })

    clearTimeout(timeout)
    const responseMs = Date.now() - start

    return {
      url,
      status: response.ok ? 'healthy' : 'unhealthy',
      statusCode: response.status,
      responseMs,
    }
  } catch (err) {
    return {
      url,
      status: 'error',
      error: err.name === 'AbortError' ? 'Timeout (10s)' : err.message,
      responseMs: Date.now() - start,
    }
  }
}
