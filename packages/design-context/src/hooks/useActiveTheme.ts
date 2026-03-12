"use client";

import { useDesignState } from './useDesignState';
import type { ThemeTokens } from '../types';

export function useActiveTheme(): { theme: ThemeTokens; isDark: boolean; publishTheme: (theme: ThemeTokens) => Promise<void> } {
  const { state, publishTheme } = useDesignState();
  return {
    theme: state.activeTheme,
    isDark: state.activeTheme.isDark,
    publishTheme,
  };
}
