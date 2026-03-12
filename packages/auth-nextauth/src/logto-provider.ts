import type { Provider } from "next-auth/providers";

export interface LogtoProviderOptions {
  /** Logto OIDC issuer URL (defaults to LOGTO_ISSUER env var) */
  issuer?: string;
  /** Logto client ID (defaults to LOGTO_CLIENT_ID env var) */
  clientId?: string;
  /** Logto client secret (defaults to LOGTO_CLIENT_SECRET env var) */
  clientSecret?: string;
  /** Login hint sent to Logto (e.g. "finderfinder", "filamentfinder") */
  loginHint?: string;
  /** Additional OIDC scopes beyond "openid email profile" */
  extraScopes?: string[];
}

/**
 * Create a Logto OIDC provider for NextAuth v5.
 *
 * By default reads credentials from environment variables:
 * - `LOGTO_ISSUER`
 * - `LOGTO_CLIENT_ID`
 * - `LOGTO_CLIENT_SECRET`
 * - `LOGTO_LOGIN_HINT` (optional override for loginHint)
 *
 * Returns `null` if the required env vars are missing, so callers can
 * safely filter: `[createLogtoProvider(opts)].filter(Boolean)`.
 *
 * @example
 * ```ts
 * import { createLogtoProvider } from "@mw/auth-nextauth/logto-provider";
 *
 * const provider = createLogtoProvider({ loginHint: "filamentfinder" });
 * ```
 */
export function createLogtoProvider(
  options: LogtoProviderOptions = {}
): Provider | null {
  const issuer = options.issuer ?? process.env.LOGTO_ISSUER;
  const clientId = options.clientId ?? process.env.LOGTO_CLIENT_ID;
  const clientSecret = options.clientSecret ?? process.env.LOGTO_CLIENT_SECRET;

  if (!issuer || !clientId || !clientSecret) {
    return null;
  }

  const loginHint =
    process.env.LOGTO_LOGIN_HINT ?? options.loginHint ?? "";
  const scopes = ["openid", "email", "profile"];
  if (options.extraScopes) {
    scopes.push(...options.extraScopes);
  }

  return {
    id: "logto",
    name: "Logto",
    type: "oidc",
    allowDangerousEmailAccountLinking: true,
    issuer,
    clientId,
    clientSecret,
    authorization: {
      params: {
        scope: scopes.join(" "),
        login_hint: loginHint,
      },
    },
    profile(profile) {
      const email =
        (profile.email as string) || `${profile.sub}@logto.local`;
      return {
        id: profile.sub as string,
        email,
        name: (profile.name as string) || email.split("@")[0],
        image: profile.picture as string | undefined,
      };
    },
  } satisfies Provider;
}
