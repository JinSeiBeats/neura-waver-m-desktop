/**
 * @mw/test-utils — Shared testing utilities for the Master Weaver ecosystem.
 *
 * Subpath exports:
 *   @mw/test-utils/vitest   — Vitest config presets (nextjs-app, node-package, express-worker)
 *   @mw/test-utils/db       — Mock Drizzle database helpers
 *   @mw/test-utils/auth     — Mock NextAuth session/user helpers
 *   @mw/test-utils/react    — Custom render wrapper with providers
 *   @mw/test-utils/helpers  — Factory builders, ID generators, custom assertions
 */

export { createNextjsAppConfig, createNodePackageConfig, createExpressWorkerConfig } from './vitest/presets.js';
export { createMockDb, createMockQuery } from './db/mock-db.js';
export { createMockSession, createMockAdminAuth, createMockUser } from './auth/mock-auth.js';
export { createFactory, createId, createTimestamp } from './helpers/factories.js';
export { expectToBeValidDate, expectToMatchShape } from './helpers/assertions.js';
