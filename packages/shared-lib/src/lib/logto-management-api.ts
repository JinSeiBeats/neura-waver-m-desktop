// ---------------------------------------------------------------------------
// Logto Management API client -- standalone for use in Next.js server actions
// Shared across all Finder ecosystem apps (auth.finderfinder.org)
// ---------------------------------------------------------------------------

// Self-hosted OSS always uses "default" tenant
const MANAGEMENT_API_RESOURCE = "https://default.logto.app/api";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface LogtoConfig {
  /** Base Logto endpoint (e.g. https://auth.finderfinder.org) */
  endpoint: string;
  m2mAppId: string;
  m2mAppSecret: string;
}

export interface LogtoApplication {
  id: string;
  name: string;
  description: string;
  type: "Native" | "SPA" | "Traditional" | "MachineToMachine" | "Protected";
  oidcClientMetadata: {
    redirectUris: string[];
    postLogoutRedirectUris: string[];
  };
  customClientMetadata: Record<string, unknown>;
  createdAt: number;
  updatedAt: number;
}

export interface LogtoSignInExperience {
  color: {
    primaryColor: string;
    isDarkModeEnabled: boolean;
    darkPrimaryColor: string;
  };
  branding: {
    logoUrl?: string;
    darkLogoUrl?: string;
    favicon?: string;
  };
  mfa: {
    factors: string[];
    policy: string;
  };
  signIn: {
    methods: Array<{
      identifier: string;
      password: boolean;
      verificationCode: boolean;
      isPasswordPrimary: boolean;
    }>;
  };
  signUp: {
    identifiers: string[];
    password: boolean;
    verify: boolean;
  };
  customCss?: string;
}

export interface LogtoConnector {
  id: string;
  connectorId: string;
  platform: string | null;
  type: "Email" | "Sms" | "Social";
  enabled: boolean;
  name: Record<string, string>;
}

export interface LogtoResource {
  id: string;
  name: string;
  indicator: string;
  isDefault: boolean;
}

// ---------------------------------------------------------------------------
// Error classes
// ---------------------------------------------------------------------------

export class LogtoApiError extends Error {
  status: number;
  body: string;
  constructor(status: number, body: string) {
    super(`Logto API returned ${status}: ${body.slice(0, 500)}`);
    this.name = "LogtoApiError";
    this.status = status;
    this.body = body;
  }
}

export class LogtoRateLimitError extends Error {
  retryAfter: number;
  constructor(retryAfter: number) {
    super(`Logto API rate limited. Retry after ${retryAfter}s`);
    this.name = "LogtoRateLimitError";
    this.retryAfter = retryAfter;
  }
}

// ---------------------------------------------------------------------------
// Config parser
// ---------------------------------------------------------------------------

export function parseLogtoConfig(): LogtoConfig | null {
  const issuer = process.env.LOGTO_ISSUER;
  if (!issuer) return null;

  const m2mAppId = process.env.LOGTO_M2M_APP_ID;
  const m2mAppSecret = process.env.LOGTO_M2M_APP_SECRET;
  if (!m2mAppId || !m2mAppSecret) return null;

  // Strip /oidc suffix to get the base endpoint
  const endpoint = issuer.replace(/\/oidc\/?$/, "");

  return { endpoint, m2mAppId, m2mAppSecret };
}

// ---------------------------------------------------------------------------
// Token management (in-memory cache)
// ---------------------------------------------------------------------------

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getAccessToken(config: LogtoConfig): Promise<string> {
  // Return cached token if still valid (with 60s buffer)
  if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
    return cachedToken.token;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);

  try {
    const credentials = Buffer.from(
      `${config.m2mAppId}:${config.m2mAppSecret}`
    ).toString("base64");

    const response = await fetch(`${config.endpoint}/oidc/token`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${credentials}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        resource: MANAGEMENT_API_RESOURCE,
        scope: "all",
      }).toString(),
      signal: controller.signal,
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "(no body)");
      throw new LogtoApiError(
        response.status,
        `Token request failed: ${text}`
      );
    }

    const data = (await response.json()) as {
      access_token: string;
      expires_in: number;
    };

    cachedToken = {
      token: data.access_token,
      expiresAt: Date.now() + data.expires_in * 1000,
    };

    return data.access_token;
  } finally {
    clearTimeout(timeout);
  }
}

// ---------------------------------------------------------------------------
// REST client
// ---------------------------------------------------------------------------

async function apiRequest<T>(
  config: LogtoConfig,
  method: string,
  path: string,
  body?: unknown
): Promise<T> {
  const token = await getAccessToken(config);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);

  try {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };

    const response = await fetch(`${config.endpoint}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    if (response.status === 429) {
      const retryAfter = parseInt(
        response.headers.get("Retry-After") || "60",
        10
      );
      throw new LogtoRateLimitError(retryAfter);
    }

    if (!response.ok) {
      const text = await response.text().catch(() => "(no body)");
      throw new LogtoApiError(response.status, text);
    }

    const text = await response.text();
    if (!text) return {} as T;
    return JSON.parse(text) as T;
  } finally {
    clearTimeout(timeout);
  }
}

/** Like apiRequest but also returns headers (for pagination). */
async function apiRequestWithHeaders<T>(
  config: LogtoConfig,
  method: string,
  path: string
): Promise<{ data: T; headers: Headers }> {
  const token = await getAccessToken(config);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);

  try {
    const response = await fetch(`${config.endpoint}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
    });

    if (response.status === 429) {
      const retryAfter = parseInt(
        response.headers.get("Retry-After") || "60",
        10
      );
      throw new LogtoRateLimitError(retryAfter);
    }

    if (!response.ok) {
      const text = await response.text().catch(() => "(no body)");
      throw new LogtoApiError(response.status, text);
    }

    const data = (await response.json()) as T;
    return { data, headers: response.headers };
  } finally {
    clearTimeout(timeout);
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export async function fetchApplications(
  config: LogtoConfig
): Promise<LogtoApplication[]> {
  return apiRequest<LogtoApplication[]>(config, "GET", "/api/applications");
}

export async function fetchApplication(
  config: LogtoConfig,
  id: string
): Promise<LogtoApplication> {
  return apiRequest<LogtoApplication>(config, "GET", `/api/applications/${id}`);
}

export async function fetchSignInExperience(
  config: LogtoConfig
): Promise<LogtoSignInExperience> {
  return apiRequest<LogtoSignInExperience>(config, "GET", "/api/sign-in-exp");
}

export async function fetchConnectors(
  config: LogtoConfig
): Promise<LogtoConnector[]> {
  return apiRequest<LogtoConnector[]>(config, "GET", "/api/connectors");
}

export async function fetchResources(
  config: LogtoConfig
): Promise<LogtoResource[]> {
  return apiRequest<LogtoResource[]>(config, "GET", "/api/resources");
}

export async function fetchUsersCount(config: LogtoConfig): Promise<number> {
  const { headers } = await apiRequestWithHeaders<unknown[]>(
    config,
    "GET",
    "/api/users?page=1&page_size=1"
  );
  const total = headers.get("Total-Number");
  return total ? parseInt(total, 10) : 0;
}

export interface LogtoMfaVerification {
  id: string;
  type: "Totp" | "WebAuthn" | "BackupCode";
  createdAt: string;
}

/**
 * Check if a user has MFA factors configured by querying Logto Management API.
 * Returns true if the user has at least one TOTP or WebAuthn factor.
 */
export async function fetchUserHasMfa(
  config: LogtoConfig,
  userId: string
): Promise<boolean> {
  try {
    const verifications = await apiRequest<LogtoMfaVerification[]>(
      config,
      "GET",
      `/api/users/${encodeURIComponent(userId)}/mfa-verifications`
    );
    return verifications.some(v => v.type === "Totp" || v.type === "WebAuthn");
  } catch {
    return false;
  }
}

export interface LogtoTotpSecret {
  type: "Totp";
  id: string;
  secret: string;
  secretQrCode: string;
}

/**
 * Create a TOTP MFA verification for a user via Logto Management API.
 * Returns the secret, QR code data URI, and verification ID.
 * WARNING: The TOTP is immediately active -- verify the user can produce
 * a valid code before considering setup complete.
 */
export async function createUserTotp(
  config: LogtoConfig,
  userId: string
): Promise<LogtoTotpSecret> {
  return apiRequest<LogtoTotpSecret>(
    config,
    "POST",
    `/api/users/${encodeURIComponent(userId)}/mfa-verifications`,
    { type: "Totp" }
  );
}

/**
 * Delete an MFA verification from a user's account.
 * Used to rollback if the user fails to verify their TOTP setup.
 */
export async function deleteUserMfaVerification(
  config: LogtoConfig,
  userId: string,
  verificationId: string
): Promise<void> {
  await apiRequest<void>(
    config,
    "DELETE",
    `/api/users/${encodeURIComponent(userId)}/mfa-verifications/${encodeURIComponent(verificationId)}`
  );
}

export async function fetchJwtCustomizer(
  config: LogtoConfig
): Promise<unknown | null> {
  try {
    return await apiRequest<unknown>(
      config,
      "GET",
      "/api/configs/jwt-customizer"
    );
  } catch (err) {
    // 404 means not configured -- return null instead of throwing
    if (err instanceof LogtoApiError && err.status === 404) {
      return null;
    }
    throw err;
  }
}
