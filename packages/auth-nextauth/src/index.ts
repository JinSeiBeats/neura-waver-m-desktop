import NextAuth from "next-auth";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { desc, eq, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { createHash } from "crypto";
import type { Provider } from "next-auth/providers";
import { isSuperAdmin, canAccessAdminPanel } from "@mw/shared-lib";
import {
  parseLogtoConfig,
  fetchUserHasMfa,
} from "@mw/shared-lib/lib/logto-management-api";
import type { MWAuthConfig, SecurityEventInput } from "./types";

/**
 * Extract IP hash and user-agent from the current request headers (non-throwing).
 */
async function getRequestContext(): Promise<{
  ipHash: string | null;
  userAgent: string | null;
}> {
  try {
    const hdrs = await headers();
    const ip =
      hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      hdrs.get("x-real-ip") ||
      null;
    const ipHash = ip
      ? createHash("sha256").update(ip).digest("hex").slice(0, 16)
      : null;
    const userAgent = hdrs.get("user-agent") || null;
    return { ipHash, userAgent };
  } catch {
    return { ipHash: null, userAgent: null };
  }
}

/**
 * Create a fully configured NextAuth instance for a Master Weaver app.
 *
 * Returns the standard NextAuth exports: `handlers`, `auth`, `signIn`, `signOut`.
 *
 * @example
 * ```ts
 * // apps/finder-finder/src/lib/auth.ts
 * import { createAuth } from "@mw/auth-nextauth";
 * import { db } from "@/db";
 * import {
 *   users, accounts, sessions, verificationTokens, logoutEvents,
 * } from "@/db/schema";
 *
 * export const { handlers, auth, signIn, signOut } = createAuth({
 *   db,
 *   tables: { users, accounts, sessions, verificationTokens, logoutEvents },
 *   loginHint: "finderfinder",
 * });
 * ```
 */
export function createAuth(config: MWAuthConfig) {
  const {
    db,
    tables,
    loginHint,
    sessionMaxAge,
    includeLogtoSub = true,
    signInPage = "/login",
    errorPage = "/login",
    hasPermission,
    logSecurityEvent,
    logoutCache,
  } = config;

  // ---------------------------------------------------------------------------
  // Provider setup
  // ---------------------------------------------------------------------------

  const providers: Provider[] = [];

  if (
    process.env.LOGTO_ISSUER &&
    process.env.LOGTO_CLIENT_ID &&
    process.env.LOGTO_CLIENT_SECRET
  ) {
    providers.push({
      id: "logto",
      name: "Logto",
      type: "oidc",
      allowDangerousEmailAccountLinking: true,
      issuer: process.env.LOGTO_ISSUER,
      clientId: process.env.LOGTO_CLIENT_ID,
      clientSecret: process.env.LOGTO_CLIENT_SECRET,
      authorization: {
        params: {
          scope: "openid email profile",
          login_hint: process.env.LOGTO_LOGIN_HINT || loginHint || "",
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
    });
  }

  // ---------------------------------------------------------------------------
  // NextAuth configuration
  // ---------------------------------------------------------------------------

  // @ts-ignore NextAuth v5 type portability issue (TS2742)
  return NextAuth({
    trustHost: true,

    adapter: DrizzleAdapter(db, {
      usersTable: tables.users,
      accountsTable: tables.accounts,
      sessionsTable: tables.sessions,
      verificationTokensTable: tables.verificationTokens,
    }),

    session: {
      strategy: "jwt",
      ...(sessionMaxAge ? { maxAge: sessionMaxAge } : {}),
    },

    pages: {
      signIn: signInPage,
      error: errorPage,
    },

    providers,

    // @ts-expect-error - exists at runtime but not in beta type definitions
    allowDangerousEmailAccountLinking: true,

    // -------------------------------------------------------------------------
    // Logger: capture auth errors as security events
    // -------------------------------------------------------------------------

    logger: {
      error: async (error: Error) => {
        console.error(
          "[auth] Error:",
          error.name,
          error.message,
          error.cause ?? "",
          error.stack ?? ""
        );

        if (logSecurityEvent) {
          try {
            const { ipHash, userAgent } = await getRequestContext();
            await logSecurityEvent({
              eventType: "auth_failure",
              severity: "medium",
              ipHash,
              userAgent,
              details: {
                error: error.message ?? "Unknown auth error",
                errorName: error.name ?? "Error",
              },
              pageUrl: "/api/auth",
            });
          } catch {
            // Never let logging break the auth flow
          }
        }
      },
    },

    // -------------------------------------------------------------------------
    // Callbacks
    // -------------------------------------------------------------------------

    callbacks: {
      async jwt({ token, user, account }) {
        // Initial sign-in: persist user id
        if (user) {
          token.id = user.id;
        }

        // Store id_token and Logto sub for federated/back-channel logout
        if (account?.id_token) {
          token.idToken = account.id_token;
        }
        if (account?.providerAccountId) {
          token.logtoSub = account.providerAccountId;
          token.issuedAt = Math.floor(Date.now() / 1000);
        }

        // ----- MFA verification status from OIDC tokens -----
        if (account) {
          let mfaVerified = false;

          const MFA_AMR_VALUES = [
            "mfa",
            "totp",
            "otp",
            "hwk",
            "swk",
            "sms",
            "webauthn",
          ];

          // Check id_token AMR claim
          if (account.id_token) {
            try {
              const idPayload = JSON.parse(
                Buffer.from(
                  account.id_token.split(".")[1],
                  "base64url"
                ).toString()
              );
              const amr = idPayload.amr as string[] | undefined;
              if (amr?.some((v: string) => MFA_AMR_VALUES.includes(v)))
                mfaVerified = true;
            } catch {
              /* ignore decode errors */
            }
          }

          // Check access_token mfa_enabled claim
          if (!mfaVerified && account.access_token) {
            try {
              const payload = JSON.parse(
                Buffer.from(
                  account.access_token.split(".")[1],
                  "base64url"
                ).toString()
              );
              if (payload.mfa_enabled === true) mfaVerified = true;
            } catch {
              /* ignore decode errors */
            }
          }

          // Fall back to Logto Management API
          if (!mfaVerified && account.providerAccountId) {
            try {
              const logtoConfig = parseLogtoConfig();
              if (logtoConfig) {
                mfaVerified = await fetchUserHasMfa(
                  logtoConfig,
                  account.providerAccountId
                );
              }
            } catch {
              /* Management API not configured or unavailable */
            }
          }

          token.mfaVerified = mfaVerified;
        }

        // ----- Back-channel logout check -----
        if (token.logtoSub && token.issuedAt) {
          try {
            let logoutTime: number | null | undefined;

            if (logoutCache) {
              logoutTime = logoutCache.get(token.logtoSub as string);
            }

            if (logoutTime === undefined) {
              const latestLogout = await db.query[
                tables.logoutEvents?.modelName || "logoutEvents"
              ]?.findFirst?.({
                where: eq(
                  tables.logoutEvents.subjectId,
                  token.logtoSub as string
                ),
                orderBy: [desc(tables.logoutEvents.logoutAt)],
              });

              logoutTime = latestLogout
                ? Math.floor(latestLogout.logoutAt.getTime() / 1000)
                : null;

              if (logoutCache) {
                logoutCache.set(token.logtoSub as string, logoutTime);
              }
            }

            if (logoutTime && logoutTime > (token.issuedAt as number)) {
              return null as any;
            }
          } catch {
            // logout_events table may not exist yet
          }
        }

        // ----- Fetch / auto-create user in local DB -----
        if (token.email) {
          let dbUser = await db.query.users.findFirst({
            where: sql`lower(${tables.users.email}) = lower(${token.email})`,
          });

          if (!dbUser) {
            try {
              const newId = (token.id as string) || crypto.randomUUID();
              const emailStr = token.email as string;
              const nameStr =
                (token.name as string) || emailStr.split("@")[0];
              const generatedUsername =
                emailStr.split("@")[0] + "_" + Date.now().toString(36);

              const adminEmail = process.env.ADMIN_EMAIL;
              const role =
                adminEmail &&
                emailStr.toLowerCase() === adminEmail.toLowerCase()
                  ? "admin"
                  : "user";

              await db
                .insert(tables.users)
                .values({
                  id: newId,
                  email: emailStr,
                  displayName: nameStr,
                  username: generatedUsername,
                  role,
                  points: 0,
                  locale: "en",
                })
                .onConflictDoNothing();

              dbUser = await db.query.users.findFirst({
                where: sql`lower(${tables.users.email}) = lower(${token.email})`,
              });
            } catch (createErr) {
              console.error("[auth] Failed to auto-create user:", createErr);
            }
          }

          if (dbUser) {
            token.id = String(dbUser.id);
            token.role = dbUser.role;
            token.username = dbUser.username;
            token.points = dbUser.points;
            token.locale = dbUser.locale;
            token.avatarUrl = dbUser.avatarUrl;
            token.picture = dbUser.avatarUrl;
            token.name = dbUser.displayName || dbUser.username;

            // Auto-promote ADMIN_EMAIL if not already super admin
            const adminEmail = process.env.ADMIN_EMAIL;
            if (
              adminEmail &&
              !isSuperAdmin(dbUser.role) &&
              dbUser.email?.toLowerCase() === adminEmail.toLowerCase()
            ) {
              await db
                .update(tables.users)
                .set({ role: "admin" })
                .where(eq(tables.users.id, dbUser.id));
              token.role = "admin";
            }

            token.hasAdminAccess = await canAccessAdminPanel(
              String(dbUser.id),
              token.role as string
            );

            if (hasPermission) {
              token.hasFeedbackAccess = await hasPermission(
                String(dbUser.id),
                token.role as string,
                "feedback.submit"
              );
            }

            // Auto-generate username if missing
            if (!dbUser.username) {
              const generatedUsername =
                (dbUser.email?.split("@")[0] || "user") +
                "_" +
                Date.now().toString(36);
              await db
                .update(tables.users)
                .set({ username: generatedUsername })
                .where(eq(tables.users.id, dbUser.id));
              token.username = generatedUsername;
            }
          }
        }

        return token;
      },

      async session({ session, token }) {
        if (session.user) {
          session.user.id = token.id as string;
          session.user.role = token.role as string;
          session.user.username = token.username as string;
          session.user.points = token.points as number;
          session.user.locale = token.locale as string;
          session.user.avatarUrl = (token.avatarUrl as string) ?? null;
          session.user.image = (token.avatarUrl as string) ?? null;
          session.user.hasAdminAccess =
            (token.hasAdminAccess as boolean) ?? false;
          session.user.hasFeedbackAccess =
            (token.hasFeedbackAccess as boolean) ?? false;
          session.user.mfaVerified =
            (token.mfaVerified as boolean) ?? false;

          if (includeLogtoSub) {
            session.user.logtoSub =
              (token.logtoSub as string) ?? null;
          }
        }
        return session;
      },
    },

    // -------------------------------------------------------------------------
    // Events
    // -------------------------------------------------------------------------

    events: {
      async signIn({ user, account }) {
        if (logSecurityEvent) {
          try {
            const { ipHash, userAgent } = await getRequestContext();
            await logSecurityEvent({
              eventType: "auth_success",
              severity: "low",
              userId: user.id ?? null,
              ipHash,
              userAgent,
              details: {
                email: user.email ?? "unknown",
                provider: account?.provider ?? "unknown",
                isNewUser: !!(account && user.id),
              },
              pageUrl: "/api/auth/callback",
            });
          } catch {
            // Never let logging break the auth flow
          }
        }
      },
    },
  });
}

// Re-export types for convenience
export type { MWAuthConfig, SecurityEventInput } from "./types";

// Re-export Logto provider factory
export { createLogtoProvider } from "./logto-provider";
export type { LogtoProviderOptions } from "./logto-provider";

// Re-export admin-auth utilities
export { createAdminAuth } from "./admin-auth";
export type { AdminAuthConfig, AdminAuthSession } from "./admin-auth";
