/**
 * OpenMailer API Client
 *
 * Typed client for Finder apps to communicate with the OpenMailer API.
 * Auto-attaches auth tokens and workspace IDs from environment config.
 */

const OPENMAILER_API_URL =
  process.env.OPENMAILER_API_URL || "http://localhost:3020";
const OPENMAILER_WORKSPACE_ID = process.env.OPENMAILER_WORKSPACE_ID || "";

// --- Types ------------------------------------------------------------------

interface ApiResponse<T> {
  data: T;
}

interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface Campaign {
  id: string;
  name: string;
  type: string;
  status: string;
  subject: string;
  fromName: string;
  fromEmail: string;
  replyTo?: string;
  templateId?: string;
  segmentId?: string;
  scheduledAt?: string;
  sentAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface CampaignWithStats extends Campaign {
  stats: Record<string, number>;
}

interface Contact {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  status: string;
  score: number;
  customFields: Record<string, unknown>;
  emailConsent: boolean;
  trackingConsent: boolean;
  createdAt: string;
  updatedAt: string;
}

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  htmlBody: string;
  jsonBody?: unknown;
  category: string;
  createdAt: string;
  updatedAt: string;
}

interface Segment {
  id: string;
  name: string;
  conditions: unknown[];
  conditionLogic: string;
  isDynamic: boolean;
  contactCount?: number;
  createdAt: string;
  updatedAt: string;
}

interface Automation {
  id: string;
  name: string;
  status: string;
  triggerType: string;
  triggerConfig: unknown;
  steps?: unknown[];
  createdAt: string;
  updatedAt: string;
}

interface Form {
  id: string;
  name: string;
  fields: unknown[];
  settings: unknown;
  createdAt: string;
  updatedAt: string;
}

interface Tag {
  id: string;
  name: string;
  color?: string;
  createdAt: string;
}

// --- Core Fetch -------------------------------------------------------------

async function openmailerFetch<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    token?: string;
    skipAuth?: boolean;
  } = {}
): Promise<T> {
  const { method = "GET", body, token, skipAuth = false } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (!skipAuth) {
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    if (OPENMAILER_WORKSPACE_ID) {
      headers["X-Workspace-ID"] = OPENMAILER_WORKSPACE_ID;
    }
  }

  const response = await fetch(`${OPENMAILER_API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      (errorData as { error?: string }).error ||
        `OpenMailer API error: ${response.status}`
    );
  }

  return response.json() as Promise<T>;
}

// --- Campaign API -----------------------------------------------------------

export async function getCampaigns(
  token: string,
  params?: { status?: string }
): Promise<Campaign[]> {
  const query = params?.status ? `?status=${params.status}` : "";
  const res = await openmailerFetch<ApiResponse<Campaign[]>>(
    `/api/campaigns${query}`,
    { token }
  );
  return res.data;
}

export async function getCampaign(
  token: string,
  id: string
): Promise<CampaignWithStats> {
  const res = await openmailerFetch<ApiResponse<CampaignWithStats>>(
    `/api/campaigns/${id}`,
    { token }
  );
  return res.data;
}

export async function createCampaign(
  token: string,
  data: Partial<Campaign>
): Promise<Campaign> {
  const res = await openmailerFetch<ApiResponse<Campaign>>("/api/campaigns", {
    method: "POST",
    body: data,
    token,
  });
  return res.data;
}

export async function updateCampaign(
  token: string,
  id: string,
  data: Partial<Campaign>
): Promise<Campaign> {
  const res = await openmailerFetch<ApiResponse<Campaign>>(
    `/api/campaigns/${id}`,
    { method: "PUT", body: data, token }
  );
  return res.data;
}

export async function deleteCampaign(
  token: string,
  id: string
): Promise<void> {
  await openmailerFetch(`/api/campaigns/${id}`, { method: "DELETE", token });
}

export async function sendCampaign(
  token: string,
  id: string
): Promise<{ success: boolean }> {
  return openmailerFetch(`/api/campaigns/${id}/send`, {
    method: "POST",
    token,
  });
}

// --- Contact API ------------------------------------------------------------

export async function getContacts(
  token: string,
  params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    sortBy?: string;
    sortOrder?: string;
  }
): Promise<PaginatedResponse<Contact>> {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.search) query.set("search", params.search);
  if (params?.status) query.set("status", params.status);
  if (params?.sortBy) query.set("sortBy", params.sortBy);
  if (params?.sortOrder) query.set("sortOrder", params.sortOrder);
  const qs = query.toString();
  return openmailerFetch(`/api/contacts${qs ? `?${qs}` : ""}`, { token });
}

export async function getContact(
  token: string,
  id: string
): Promise<Contact & { tags: Tag[] }> {
  const res = await openmailerFetch<
    ApiResponse<Contact & { tags: Tag[] }>
  >(`/api/contacts/${id}`, { token });
  return res.data;
}

export async function createContact(
  token: string,
  data: Partial<Contact>
): Promise<Contact> {
  const res = await openmailerFetch<ApiResponse<Contact>>("/api/contacts", {
    method: "POST",
    body: data,
    token,
  });
  return res.data;
}

export async function deleteContact(
  token: string,
  id: string
): Promise<void> {
  await openmailerFetch(`/api/contacts/${id}`, { method: "DELETE", token });
}

// --- Template API -----------------------------------------------------------

export async function getTemplates(token: string): Promise<EmailTemplate[]> {
  const res = await openmailerFetch<ApiResponse<EmailTemplate[]>>(
    "/api/templates",
    { token }
  );
  return res.data;
}

export async function getTemplate(
  token: string,
  id: string
): Promise<EmailTemplate> {
  const res = await openmailerFetch<ApiResponse<EmailTemplate>>(
    `/api/templates/${id}`,
    { token }
  );
  return res.data;
}

export async function createTemplate(
  token: string,
  data: Partial<EmailTemplate>
): Promise<EmailTemplate> {
  const res = await openmailerFetch<ApiResponse<EmailTemplate>>(
    "/api/templates",
    { method: "POST", body: data, token }
  );
  return res.data;
}

export async function updateTemplate(
  token: string,
  id: string,
  data: Partial<EmailTemplate>
): Promise<EmailTemplate> {
  const res = await openmailerFetch<ApiResponse<EmailTemplate>>(
    `/api/templates/${id}`,
    { method: "PUT", body: data, token }
  );
  return res.data;
}

export async function deleteTemplate(
  token: string,
  id: string
): Promise<void> {
  await openmailerFetch(`/api/templates/${id}`, { method: "DELETE", token });
}

// --- Segment API ------------------------------------------------------------

export async function getSegments(token: string): Promise<Segment[]> {
  const res = await openmailerFetch<ApiResponse<Segment[]>>("/api/segments", {
    token,
  });
  return res.data;
}

export async function getSegment(
  token: string,
  id: string
): Promise<Segment> {
  const res = await openmailerFetch<ApiResponse<Segment>>(
    `/api/segments/${id}`,
    { token }
  );
  return res.data;
}

export async function createSegment(
  token: string,
  data: Partial<Segment>
): Promise<Segment> {
  const res = await openmailerFetch<ApiResponse<Segment>>("/api/segments", {
    method: "POST",
    body: data,
    token,
  });
  return res.data;
}

// --- Automation API ---------------------------------------------------------

export async function getAutomations(token: string): Promise<Automation[]> {
  const res = await openmailerFetch<ApiResponse<Automation[]>>(
    "/api/automations",
    { token }
  );
  return res.data;
}

export async function getAutomation(
  token: string,
  id: string
): Promise<Automation> {
  const res = await openmailerFetch<ApiResponse<Automation>>(
    `/api/automations/${id}`,
    { token }
  );
  return res.data;
}

export async function createAutomation(
  token: string,
  data: Partial<Automation>
): Promise<Automation> {
  const res = await openmailerFetch<ApiResponse<Automation>>(
    "/api/automations",
    { method: "POST", body: data, token }
  );
  return res.data;
}

// --- Form API ---------------------------------------------------------------

export async function getForms(token: string): Promise<Form[]> {
  const res = await openmailerFetch<ApiResponse<Form[]>>("/api/forms", {
    token,
  });
  return res.data;
}

export async function createForm(
  token: string,
  data: Partial<Form>
): Promise<Form> {
  const res = await openmailerFetch<ApiResponse<Form>>("/api/forms", {
    method: "POST",
    body: data,
    token,
  });
  return res.data;
}

// --- Tag API ----------------------------------------------------------------

export async function getTags(token: string): Promise<Tag[]> {
  const res = await openmailerFetch<ApiResponse<Tag[]>>("/api/tags", {
    token,
  });
  return res.data;
}

export async function createTag(
  token: string,
  data: { name: string; color?: string }
): Promise<Tag> {
  const res = await openmailerFetch<ApiResponse<Tag>>("/api/tags", {
    method: "POST",
    body: data,
    token,
  });
  return res.data;
}

// --- Contact Sync (for auth callbacks) --------------------------------------

/**
 * Sync a user to OpenMailer as a contact on sign-in.
 * Fire-and-forget -- never breaks the auth flow.
 */
export async function syncContactToOpenMailer(data: {
  email: string;
  name?: string | null;
  locale?: string;
  source?: string;
}): Promise<void> {
  try {
    await fetch(`${OPENMAILER_API_URL}/api/forms/auto-sync/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: data.email,
        firstName: data.name?.split(" ")[0] || "",
        lastName: data.name?.split(" ").slice(1).join(" ") || "",
      }),
    });
  } catch {
    // Silent failure -- never break auth flow
  }
}

// --- Health Check -----------------------------------------------------------

export async function checkOpenMailerHealth(): Promise<{
  status: string;
  available: boolean;
}> {
  try {
    const res = await fetch(`${OPENMAILER_API_URL}/api/health`, {
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const data = (await res.json()) as { status: string };
      return { status: data.status, available: true };
    }
    return { status: "unhealthy", available: false };
  } catch {
    return { status: "unreachable", available: false };
  }
}
