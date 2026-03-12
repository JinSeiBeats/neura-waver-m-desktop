"use client";

import * as React from 'react';
import type { DesignState, DesignContextValue, ThemeTokens, DesignSystemId, SavedLayout } from './types';
import { DEFAULT_STATE } from './defaults';
import { DesignStateClient } from './client/state-client';
import { SSEListener } from './client/sse-listener';

const DesignContext = React.createContext<DesignContextValue | null>(null);

const STORAGE_KEY = 'mw-design-state';

function loadFromStorage(): DesignState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveToStorage(state: DesignState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

interface DesignContextProviderProps {
  children: React.ReactNode;
  hubUrl?: string;
  appName?: string;
}

export function DesignContextProvider({
  children,
  hubUrl = 'http://localhost:3006',
  appName = 'unknown',
}: DesignContextProviderProps) {
  const [state, setState] = React.useState<DesignState>(() => {
    return loadFromStorage() || DEFAULT_STATE;
  });
  const [isConnected, setIsConnected] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);

  const clientRef = React.useRef<DesignStateClient | null>(null);
  const sseRef = React.useRef<SSEListener | null>(null);

  // Initialize client and fetch initial state
  React.useEffect(() => {
    const client = new DesignStateClient(hubUrl);
    clientRef.current = client;

    client.getState()
      .then((serverState) => {
        setState(serverState);
        saveToStorage(serverState);
        setIsConnected(true);
      })
      .catch(() => {
        // Hub offline - use localStorage fallback
        setIsConnected(false);
      })
      .finally(() => setIsLoading(false));

    // Subscribe to SSE
    const sse = new SSEListener(hubUrl);
    sseRef.current = sse;
    const unsubscribe = sse.subscribe((newState) => {
      // Don't react to our own updates
      if (newState.lastUpdatedBy !== appName) {
        setState(newState);
        saveToStorage(newState);
      }
      setIsConnected(true);
    });

    return () => {
      unsubscribe();
      sse.disconnect();
    };
  }, [hubUrl, appName]);

  const publishTheme = React.useCallback(async (theme: ThemeTokens) => {
    const newState = { ...state, activeTheme: theme, lastUpdatedBy: appName, version: state.version + 1 };
    setState(newState);
    saveToStorage(newState);
    try {
      if (clientRef.current) {
        await clientRef.current.publishTheme(theme, appName);
      }
    } catch {
      // offline - state is already updated locally
    }
  }, [state, appName]);

  const publishDesignSystem = React.useCallback(async (id: DesignSystemId) => {
    const newState = { ...state, activeDesignSystem: id, lastUpdatedBy: appName, version: state.version + 1 };
    setState(newState);
    saveToStorage(newState);
    try {
      if (clientRef.current) {
        await clientRef.current.publishDesignSystem(id, appName);
      }
    } catch {
      // offline
    }
  }, [state, appName]);

  const publishLayouts = React.useCallback(async (layouts: SavedLayout[]) => {
    const newState = { ...state, savedLayouts: layouts, lastUpdatedBy: appName, version: state.version + 1 };
    setState(newState);
    saveToStorage(newState);
    try {
      if (clientRef.current) {
        await clientRef.current.publishLayouts(layouts, appName);
      }
    } catch {
      // offline
    }
  }, [state, appName]);

  const value: DesignContextValue = React.useMemo(() => ({
    state,
    isConnected,
    isLoading,
    publishTheme,
    publishDesignSystem,
    publishLayouts,
  }), [state, isConnected, isLoading, publishTheme, publishDesignSystem, publishLayouts]);

  return (
    <DesignContext.Provider value={value}>
      {children}
    </DesignContext.Provider>
  );
}

export { DesignContext };
