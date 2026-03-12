"use client";

import { useDesignState } from './useDesignState';
import type { ThemeTokens, DesignSystemId, SavedLayout } from '../types';

export function usePublishState() {
  const { publishTheme, publishDesignSystem, publishLayouts } = useDesignState();
  return { publishTheme, publishDesignSystem, publishLayouts };
}
