/**
 * Custom render wrapper for React component testing.
 *
 * Wraps components with common providers (mock session, custom wrappers)
 * while delegating to @testing-library/react for the actual rendering.
 */

import React, { type ReactElement, type ReactNode } from 'react';
import type { MockSession } from '../auth/mock-auth.js';
import { createMockSession } from '../auth/mock-auth.js';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface RenderWithProvidersOptions {
  /** Mock session to provide. Pass `null` for unauthenticated. Defaults to a standard mock session. */
  session?: MockSession | null;

  /** Additional wrapper component(s) to wrap around the UI. Applied inside the session context. */
  wrapper?: React.ComponentType<{ children: ReactNode }>;

  /** Any extra options forwarded to @testing-library/react's render. */
  renderOptions?: Record<string, unknown>;
}

// ---------------------------------------------------------------------------
// Minimal SessionContext mock
// ---------------------------------------------------------------------------

/** Lightweight session context — avoids importing next-auth as a hard dep. */
const SessionContext = React.createContext<{
  data: MockSession | null;
  status: 'authenticated' | 'unauthenticated' | 'loading';
}>({
  data: null,
  status: 'unauthenticated',
});

/**
 * Mock SessionProvider that injects session data into context.
 * Components using `useSession()` from next-auth will NOT see this context
 * (they use their own). For those, you should mock `next-auth/react` in your
 * test setup. This provider is useful for your own components that accept
 * session via props or a custom context.
 */
function MockSessionProvider({
  session,
  children,
}: {
  session: MockSession | null;
  children: ReactNode;
}) {
  const value = {
    data: session,
    status: session ? 'authenticated' as const : 'unauthenticated' as const,
  };

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
}

/** Hook to consume the mock session context. */
export function useMockSession() {
  return React.useContext(SessionContext);
}

// ---------------------------------------------------------------------------
// renderWithProviders
// ---------------------------------------------------------------------------

/**
 * Renders a React element wrapped with ecosystem-standard providers.
 *
 * Requires `@testing-library/react` as a peer dependency.
 *
 * @example
 * ```tsx
 * import { renderWithProviders } from '@mw/test-utils/react';
 *
 * test('renders greeting', () => {
 *   const { getByText } = renderWithProviders(<MyComponent />);
 *   expect(getByText('Hello')).toBeDefined();
 * });
 *
 * // With custom session:
 * renderWithProviders(<AdminPanel />, {
 *   session: createMockSession({ user: { role: 'admin' } }),
 * });
 * ```
 */
export function renderWithProviders(
  ui: ReactElement,
  options: RenderWithProvidersOptions = {},
) {
  const {
    session = createMockSession(),
    wrapper: InnerWrapper,
    renderOptions = {},
  } = options;

  // Dynamically import @testing-library/react to keep it as a peer dep
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  let rtlRender: (ui: ReactElement, options?: Record<string, unknown>) => Record<string, unknown>;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const rtl = require('@testing-library/react');
    rtlRender = rtl.render;
  } catch {
    throw new Error(
      '@testing-library/react is required for renderWithProviders. ' +
      'Install it as a dev dependency: npm i -D @testing-library/react',
    );
  }

  function AllProviders({ children }: { children: ReactNode }) {
    let content = <>{children}</>;

    if (InnerWrapper) {
      content = <InnerWrapper>{content}</InnerWrapper>;
    }

    return (
      <MockSessionProvider session={session}>
        {content}
      </MockSessionProvider>
    );
  }

  return rtlRender(ui, {
    wrapper: AllProviders,
    ...renderOptions,
  });
}

export { SessionContext };
