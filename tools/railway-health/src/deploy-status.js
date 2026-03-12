import { header, c, jsonOutput } from '../../_shared/utils.js'
import { discoverServices } from './discover-services.js'

/**
 * Check Railway deployment status via the Railway API.
 * Requires RAILWAY_API_TOKEN environment variable.
 */
export async function deployStatus(repos, opts) {
  header('Railway Deployment Status')

  const token = process.env.RAILWAY_API_TOKEN
  if (!token) {
    console.log(`  ${c.yellow}⚠ RAILWAY_API_TOKEN not set.${c.reset}`)
    console.log(`  ${c.dim}Set RAILWAY_API_TOKEN to enable deployment status checks.${c.reset}`)
    console.log(`  ${c.dim}Get your token at https://railway.app/account/tokens${c.reset}`)
    return []
  }

  const results = []

  for (const repo of repos) {
    const projectId = repo.railwayProjectId
    if (!projectId) continue

    console.log(`\n  ${c.bold}${repo.name}${c.reset} ${c.dim}(${repo.ecosystem})${c.reset}`)

    try {
      const deployments = await fetchDeployments(token, projectId)

      if (deployments.length === 0) {
        console.log(`    ${c.dim}No recent deployments${c.reset}`)
        continue
      }

      for (const deploy of deployments.slice(0, 5)) {
        const icon = getStatusIcon(deploy.status)
        const time = new Date(deploy.createdAt).toLocaleString()
        console.log(`    ${icon} ${deploy.status} ${c.dim}(${time})${c.reset}`)

        if (opts.verbose && deploy.meta?.commitMessage) {
          console.log(`      ${c.dim}${deploy.meta.commitMessage}${c.reset}`)
        }
      }

      results.push({
        repo: repo.name,
        projectId,
        deployments: deployments.slice(0, 5),
      })
    } catch (err) {
      console.log(`    ${c.red}✗ API error: ${err.message}${c.reset}`)
    }
  }

  if (results.length === 0) {
    console.log(`  ${c.dim}No repos with railwayProjectId configured.${c.reset}`)
    console.log(`  ${c.dim}Add "railwayProjectId" to repo entries in ecosystem.json.${c.reset}`)
  }

  if (opts.json) jsonOutput(results)
  return results
}

async function fetchDeployments(token, projectId) {
  const query = `
    query ($projectId: String!) {
      deployments(input: { projectId: $projectId }, first: 5) {
        edges {
          node {
            id
            status
            createdAt
            meta {
              commitMessage
              branch
            }
          }
        }
      }
    }
  `

  const response = await fetch('https://backboard.railway.app/graphql/v2', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ query, variables: { projectId } }),
  })

  if (!response.ok) {
    throw new Error(`Railway API returned ${response.status}`)
  }

  const data = await response.json()
  if (data.errors) {
    throw new Error(data.errors[0].message)
  }

  return (data.data?.deployments?.edges || []).map(e => e.node)
}

function getStatusIcon(status) {
  switch (status?.toUpperCase()) {
    case 'SUCCESS': return `${c.green}✓${c.reset}`
    case 'DEPLOYING': return `${c.blue}◎${c.reset}`
    case 'BUILDING': return `${c.cyan}◎${c.reset}`
    case 'CRASHED': return `${c.red}✗${c.reset}`
    case 'FAILED': return `${c.red}✗${c.reset}`
    case 'REMOVED': return `${c.dim}○${c.reset}`
    default: return `${c.yellow}?${c.reset}`
  }
}
