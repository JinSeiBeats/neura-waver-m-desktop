"use server";

import {
  parseLogtoConfig,
  fetchApplications,
  fetchApplication,
  fetchSignInExperience,
  fetchConnectors,
  fetchUsersCount,
  fetchJwtCustomizer,
  type LogtoApplication,
  type LogtoSignInExperience,
  type LogtoConnector,
} from "../lib/logto-management-api";
import { z } from "zod";

const applicationIdSchema = z.string().min(1).max(255);

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface LogtoConfigStatus {
  configured: boolean;
  endpoint: string | null;
}

export interface AuthOverview {
  configStatus: LogtoConfigStatus;
  applicationCount: number;
  usersCount: number;
  mfaEnabled: boolean;
  mfaFactors: string[];
  mfaPolicy: string;
  connectorsCount: number;
  jwtCustomizerConfigured: boolean;
}

/**
 * Permission checker function type.
 * Each app provides its own implementation that wraps requirePermission().
 * Returns { error?: string } -- if error is truthy, the caller lacks permission.
 */
export type PermissionChecker = (
  permissionKey: string
) => Promise<{ error?: string }>;

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export async function getLogtoConfigStatusAction(
  checkPermission: PermissionChecker
): Promise<{
  success: boolean;
  error?: string;
  data?: LogtoConfigStatus;
}> {
  const { error } = await checkPermission("auth.dashboard");
  if (error) return { success: false, error };

  const config = parseLogtoConfig();

  return {
    success: true,
    data: {
      configured: !!config,
      endpoint: config?.endpoint ?? null,
    },
  };
}

export async function getAuthOverviewAction(
  checkPermission: PermissionChecker
): Promise<{
  success: boolean;
  error?: string;
  data?: AuthOverview;
}> {
  const { error } = await checkPermission("auth.dashboard");
  if (error) return { success: false, error };

  const config = parseLogtoConfig();
  if (!config) {
    return {
      success: true,
      data: {
        configStatus: { configured: false, endpoint: null },
        applicationCount: 0,
        usersCount: 0,
        mfaEnabled: false,
        mfaFactors: [],
        mfaPolicy: "UserControlled",
        connectorsCount: 0,
        jwtCustomizerConfigured: false,
      },
    };
  }

  const [appsResult, usersResult, signInResult, connectorsResult, jwtResult] =
    await Promise.allSettled([
      fetchApplications(config),
      fetchUsersCount(config),
      fetchSignInExperience(config),
      fetchConnectors(config),
      fetchJwtCustomizer(config),
    ]);

  const apps =
    appsResult.status === "fulfilled" ? appsResult.value : [];
  const usersCount =
    usersResult.status === "fulfilled" ? usersResult.value : 0;
  const signIn =
    signInResult.status === "fulfilled" ? signInResult.value : null;
  const connectors =
    connectorsResult.status === "fulfilled" ? connectorsResult.value : [];
  const jwt =
    jwtResult.status === "fulfilled" ? jwtResult.value : null;

  return {
    success: true,
    data: {
      configStatus: { configured: true, endpoint: config.endpoint },
      applicationCount: apps.length,
      usersCount,
      mfaEnabled: (signIn?.mfa?.factors?.length ?? 0) > 0,
      mfaFactors: signIn?.mfa?.factors ?? [],
      mfaPolicy: signIn?.mfa?.policy ?? "UserControlled",
      connectorsCount: connectors.length,
      jwtCustomizerConfigured: jwt !== null,
    },
  };
}

export async function getApplicationsAction(
  checkPermission: PermissionChecker
): Promise<{
  success: boolean;
  error?: string;
  data?: LogtoApplication[];
}> {
  const { error } = await checkPermission("auth.applications");
  if (error) return { success: false, error };

  const config = parseLogtoConfig();
  if (!config) return { success: false, error: "Logto Management API not configured" };

  try {
    const apps = await fetchApplications(config);
    return { success: true, data: apps };
  } catch (err) {
    console.error("[finder-auth] getApplications:", err);
    return { success: false, error: "Failed to fetch applications" };
  }
}

export async function getApplicationDetailAction(
  checkPermission: PermissionChecker,
  appId: string
): Promise<{
  success: boolean;
  error?: string;
  data?: LogtoApplication;
}> {
  const { error } = await checkPermission("auth.applications");
  if (error) return { success: false, error };

  const validId = applicationIdSchema.safeParse(appId);
  if (!validId.success) return { success: false, error: "Invalid application ID" };

  const config = parseLogtoConfig();
  if (!config) return { success: false, error: "Logto Management API not configured" };

  try {
    const app = await fetchApplication(config, validId.data);
    return { success: true, data: app };
  } catch (err) {
    console.error("[finder-auth] getApplicationDetail:", err);
    return { success: false, error: "Failed to fetch application details" };
  }
}

export async function getSignInExperienceAction(
  checkPermission: PermissionChecker
): Promise<{
  success: boolean;
  error?: string;
  data?: LogtoSignInExperience;
}> {
  const { error } = await checkPermission("auth.settings");
  if (error) return { success: false, error };

  const config = parseLogtoConfig();
  if (!config) return { success: false, error: "Logto Management API not configured" };

  try {
    const exp = await fetchSignInExperience(config);
    return { success: true, data: exp };
  } catch (err) {
    console.error("[finder-auth] getSignInExperience:", err);
    return { success: false, error: "Failed to fetch sign-in experience" };
  }
}

export async function getConnectorsAction(
  checkPermission: PermissionChecker
): Promise<{
  success: boolean;
  error?: string;
  data?: LogtoConnector[];
}> {
  const { error } = await checkPermission("auth.settings");
  if (error) return { success: false, error };

  const config = parseLogtoConfig();
  if (!config) return { success: false, error: "Logto Management API not configured" };

  try {
    const connectors = await fetchConnectors(config);
    return { success: true, data: connectors };
  } catch (err) {
    console.error("[finder-auth] getConnectors:", err);
    return { success: false, error: "Failed to fetch connectors" };
  }
}

export async function getJwtCustomizerAction(
  checkPermission: PermissionChecker
): Promise<{
  success: boolean;
  error?: string;
  data?: { configured: boolean; config: unknown };
}> {
  const { error } = await checkPermission("auth.settings");
  if (error) return { success: false, error };

  const config = parseLogtoConfig();
  if (!config) return { success: false, error: "Logto Management API not configured" };

  try {
    const jwt = await fetchJwtCustomizer(config);
    return {
      success: true,
      data: { configured: jwt !== null, config: jwt },
    };
  } catch (err) {
    console.error("[finder-auth] getJwtCustomizer:", err);
    return { success: false, error: "Failed to fetch JWT customizer" };
  }
}
