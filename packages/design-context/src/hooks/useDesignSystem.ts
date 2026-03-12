"use client";

import { useDesignState } from './useDesignState';
import type { DesignSystemId } from '../types';

export function useDesignSystem(): { designSystem: DesignSystemId; publishDesignSystem: (id: DesignSystemId) => Promise<void> } {
  const { state, publishDesignSystem } = useDesignState();
  return {
    designSystem: state.activeDesignSystem,
    publishDesignSystem,
  };
}
