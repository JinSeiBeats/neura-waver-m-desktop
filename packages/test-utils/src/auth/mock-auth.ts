/**
 * Mock authentication helpers for testing components and actions
 * that depend on NextAuth sessions, user objects, or admin auth guards.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface MockUser {
  id: string;
  email: string;
  name: string;
  image?: string | null;
  role: 'user' | 'admin' | 'superadmin';
}

export interface MockSession {
  user: MockUser;
  expires: string;
}

export interface MockAdminAuth {
  /** Resolves successfully if the caller is admin (or above). Rejects otherwise. */
  requireAdmin: () => Promise<MockUser>;
  /** Resolves successfully only for superadmin. Rejects otherwise. */
  requireSuperAdmin: () => Promise<MockUser>;
  /** Returns the current session (or null). */
  getSession: () => Promise<MockSession | null>;
}

// ---------------------------------------------------------------------------
// Defaults
// ---------------------------------------------------------------------------

const DEFAULT_USER: MockUser = {
  id: 'test-user-001',
  email: 'test@example.com',
  name: 'Test User',
  image: null,
  role: 'user',
};

const DEFAULT_ADMIN: MockUser = {
  id: 'test-admin-001',
  email: 'admin@example.com',
  name: 'Test Admin',
  image: null,
  role: 'admin',
};

const DEFAULT_SUPERADMIN: MockUser = {
  id: 'test-superadmin-001',
  email: 'superadmin@example.com',
  name: 'Test Superadmin',
  image: null,
  role: 'superadmin',
};

// ---------------------------------------------------------------------------
// Factories
// ---------------------------------------------------------------------------

/**
 * Creates a mock user object with sensible defaults.
 *
 * @example
 * ```ts
 * const user = createMockUser({ role: 'admin' });
 * // { id: 'test-user-001', email: 'test@example.com', name: 'Test User', role: 'admin' }
 * ```
 */
export function createMockUser(overrides: Partial<MockUser> = {}): MockUser {
  return { ...DEFAULT_USER, ...overrides };
}

/**
 * Creates a mock NextAuth-compatible session object.
 *
 * @example
 * ```ts
 * const session = createMockSession({ user: { role: 'admin' } });
 * expect(session.user.role).toBe('admin');
 * expect(session.expires).toBeDefined();
 * ```
 */
export function createMockSession(overrides: {
  user?: Partial<MockUser>;
  expires?: string;
} = {}): MockSession {
  const expiresDefault = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  return {
    user: createMockUser(overrides.user),
    expires: overrides.expires ?? expiresDefault,
  };
}

/**
 * Creates mock admin auth guard functions for testing protected routes and actions.
 *
 * @param options.authenticated - Whether there is a session at all (default: true)
 * @param options.role - The role of the authenticated user (default: 'admin')
 *
 * @example
 * ```ts
 * // Admin access succeeds:
 * const auth = createMockAdminAuth({ role: 'admin' });
 * await expect(auth.requireAdmin()).resolves.toBeDefined();
 *
 * // Superadmin check fails for admin:
 * await expect(auth.requireSuperAdmin()).rejects.toThrow();
 *
 * // Unauthenticated:
 * const noAuth = createMockAdminAuth({ authenticated: false });
 * await expect(noAuth.requireAdmin()).rejects.toThrow();
 * ```
 */
export function createMockAdminAuth(options: {
  authenticated?: boolean;
  role?: MockUser['role'];
  user?: Partial<MockUser>;
} = {}): MockAdminAuth {
  const { authenticated = true, role = 'admin' } = options;

  const baseUser = role === 'superadmin'
    ? DEFAULT_SUPERADMIN
    : role === 'admin'
      ? DEFAULT_ADMIN
      : DEFAULT_USER;

  const user = createMockUser({ ...baseUser, ...options.user, role });
  const session = createMockSession({ user });

  return {
    requireAdmin: async () => {
      if (!authenticated) {
        throw new Error('Unauthorized: not authenticated');
      }
      if (user.role !== 'admin' && user.role !== 'superadmin') {
        throw new Error('Forbidden: admin role required');
      }
      return user;
    },

    requireSuperAdmin: async () => {
      if (!authenticated) {
        throw new Error('Unauthorized: not authenticated');
      }
      if (user.role !== 'superadmin') {
        throw new Error('Forbidden: superadmin role required');
      }
      return user;
    },

    getSession: async () => {
      return authenticated ? session : null;
    },
  };
}
