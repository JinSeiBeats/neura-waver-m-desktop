// ---------------------------------------------------------------------------
// Railway GraphQL API client -- standalone for use in Next.js server actions
// Adapted from src/worker/railway-client.ts (no worker-logger dependency)
// ---------------------------------------------------------------------------

const RAILWAY_API_URL = "https://backboard.railway.com/graphql/v2";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface RailwayConfig {
  apiToken: string;
  /** Map of Railway serviceId -> app display name */
  servicesMap: Record<string, string>;
  /** Optional environment ID filter */
  environmentId?: string;
  /** Optional project ID filter */
  projectId?: string;
}

export type DeploymentStatus =
  | "BUILDING"
  | "DEPLOYING"
  | "SUCCESS"
  | "FAILED"
  | "CRASHED"
  | "REMOVED"
  | "INITIALIZING"
  | "WAITING"
  | "QUEUED"
  | "SLEEPING"
  | "SKIPPED";

export interface RailwayDeployment {
  id: string;
  status: DeploymentStatus;
  createdAt: string;
  updatedAt: string;
  meta?: {
    commitHash?: string;
    commitMessage?: string;
    branch?: string;
    repo?: string;
  };
}

export class RailwayRateLimitError extends Error {
  retryAfter: number;
  constructor(retryAfter: number) {
    super(`Railway API rate limited. Retry after ${retryAfter}s`);
    this.name = "RailwayRateLimitError";
    this.retryAfter = retryAfter;
  }
}

// ---------------------------------------------------------------------------
// GraphQL queries
// ---------------------------------------------------------------------------

const DEPLOYMENTS_QUERY = `
query deployments($input: DeploymentListInput!, $first: Int) {
  deployments(input: $input, first: $first) {
    edges {
      node {
        id
        status
        createdAt
        updatedAt
        meta
      }
    }
  }
}`;

const BUILD_LOGS_QUERY = `
query buildLogs($deploymentId: String!, $limit: Int) {
  buildLogs(deploymentId: $deploymentId, limit: $limit) {
    timestamp
    message
    severity
  }
}`;

const DEPLOY_LOGS_QUERY = `
query deploymentLogs($deploymentId: String!, $limit: Int) {
  deploymentLogs(deploymentId: $deploymentId, limit: $limit) {
    timestamp
    message
    severity
  }
}`;

// ---------------------------------------------------------------------------
// Config parser
// ---------------------------------------------------------------------------

export function parseRailwayConfig(): RailwayConfig | null {
  const apiToken = process.env.RAILWAY_API_TOKEN;
  if (!apiToken) return null;

  const servicesMapRaw = process.env.RAILWAY_SERVICES_MAP;
  if (!servicesMapRaw) return null;

  let servicesMap: Record<string, string>;
  try {
    servicesMap = JSON.parse(servicesMapRaw);
    if (
      typeof servicesMap !== "object" ||
      Array.isArray(servicesMap) ||
      Object.keys(servicesMap).length === 0
    ) {
      throw new Error("Must be a non-empty object");
    }
  } catch {
    console.error("[railway-api] Invalid RAILWAY_SERVICES_MAP JSON");
    return null;
  }

  return {
    apiToken,
    servicesMap,
    environmentId: process.env.RAILWAY_ENVIRONMENT_ID || undefined,
    projectId: process.env.RAILWAY_PROJECT_ID || undefined,
  };
}

// ---------------------------------------------------------------------------
// GraphQL client
// ---------------------------------------------------------------------------

interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

async function graphqlQuery<T>(
  config: RailwayConfig,
  query: string,
  variables: Record<string, unknown>
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);

  try {
    const response = await fetch(RAILWAY_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiToken}`,
      },
      body: JSON.stringify({ query, variables }),
      signal: controller.signal,
    });

    if (response.status === 429) {
      const retryAfter = parseInt(
        response.headers.get("Retry-After") || "60",
        10
      );
      throw new RailwayRateLimitError(retryAfter);
    }

    if (!response.ok) {
      const body = await response.text().catch(() => "(no body)");
      throw new Error(
        `Railway API returned ${response.status}: ${body.slice(0, 500)}`
      );
    }

    const json = (await response.json()) as GraphQLResponse<T>;

    if (json.errors && json.errors.length > 0) {
      throw new Error(`Railway GraphQL error: ${json.errors[0].message}`);
    }

    if (!json.data) {
      throw new Error("Railway API returned no data");
    }

    return json.data;
  } finally {
    clearTimeout(timeout);
  }
}

// ---------------------------------------------------------------------------
// Public API -- Deployments
// ---------------------------------------------------------------------------

export async function fetchRecentDeployments(
  config: RailwayConfig,
  serviceId: string,
  limit = 10
): Promise<RailwayDeployment[]> {
  const input: Record<string, unknown> = { serviceId };
  if (config.environmentId) input.environmentId = config.environmentId;
  if (config.projectId) input.projectId = config.projectId;

  const data = await graphqlQuery<{
    deployments: { edges: Array<{ node: RailwayDeployment }> };
  }>(config, DEPLOYMENTS_QUERY, { input, first: limit });

  return data.deployments.edges.map((e) => e.node);
}

export async function fetchBuildLogs(
  config: RailwayConfig,
  deploymentId: string,
  limit = 500
): Promise<string> {
  try {
    const data = await graphqlQuery<{
      buildLogs: Array<{
        timestamp: string;
        message: string;
        severity: string;
      }>;
    }>(config, BUILD_LOGS_QUERY, { deploymentId, limit });

    if (!data.buildLogs || data.buildLogs.length === 0) return "";
    return data.buildLogs.map((l) => `[${l.severity}] ${l.message}`).join("\n");
  } catch (err) {
    console.warn("[railway-api] Failed to fetch build logs:", err);
    return "";
  }
}

export async function fetchDeployLogs(
  config: RailwayConfig,
  deploymentId: string,
  limit = 200
): Promise<string> {
  try {
    const data = await graphqlQuery<{
      deploymentLogs: Array<{
        timestamp: string;
        message: string;
        severity: string;
      }>;
    }>(config, DEPLOY_LOGS_QUERY, { deploymentId, limit });

    if (!data.deploymentLogs || data.deploymentLogs.length === 0) return "";
    return data.deploymentLogs
      .map((l) => `[${l.severity}] ${l.message}`)
      .join("\n");
  } catch (err) {
    console.warn("[railway-api] Failed to fetch deploy logs:", err);
    return "";
  }
}

// ---------------------------------------------------------------------------
// Public API -- Ecosystem Health
// ---------------------------------------------------------------------------

export interface ServiceHealthResult {
  url: string;
  name: string;
  healthy: boolean;
  statusCode: number | null;
  responseTimeMs: number | null;
  error: string | null;
}

const ECOSYSTEM_APPS = [
  { name: "FinderFinder", url: "https://www.finderfinder.org/api/health" },
  {
    name: "FilamentFinder",
    url: "https://www.filamentfinder.org/api/health",
  },
  { name: "MachineFinder", url: "https://www.machinefinder.org/api/health" },
  { name: "ResinFinder", url: "https://www.resinfinder.org/api/health" },
];

export async function fetchEcosystemHealth(): Promise<ServiceHealthResult[]> {
  const results = await Promise.allSettled(
    ECOSYSTEM_APPS.map(async (app) => {
      const start = Date.now();
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10_000);

      try {
        const res = await fetch(app.url, {
          signal: controller.signal,
          cache: "no-store",
        });
        const elapsed = Date.now() - start;
        return {
          url: app.url,
          name: app.name,
          healthy: res.ok,
          statusCode: res.status,
          responseTimeMs: elapsed,
          error: res.ok ? null : `HTTP ${res.status}`,
        };
      } catch (err) {
        const elapsed = Date.now() - start;
        return {
          url: app.url,
          name: app.name,
          healthy: false,
          statusCode: null,
          responseTimeMs: elapsed > 9900 ? null : elapsed,
          error: err instanceof Error ? err.message : "Unknown error",
        };
      } finally {
        clearTimeout(timeout);
      }
    })
  );

  return results.map((r, i) =>
    r.status === "fulfilled"
      ? r.value
      : {
          url: ECOSYSTEM_APPS[i].url,
          name: ECOSYSTEM_APPS[i].name,
          healthy: false,
          statusCode: null,
          responseTimeMs: null,
          error: "Promise rejected",
        }
  );
}
