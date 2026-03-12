export type DesignSystemId = 'default' | 'fluent' | 'material' | 'swiss';

export interface ThemeTokens {
  name: string;
  colors: Record<string, string>;  // HSL values like "262 83% 58%"
  typography: {
    fontFamily: string;
    fontFamilyMono: string;
    fontSizeBase: string;
    fontSizeScale: number;
  };
  spacing: {
    radius: string;
    radiusScale: string;
    spacingUnit: string;
  };
  isDark: boolean;
}

export interface SavedLayout {
  id: string;
  name: string;
  nodes: unknown[];  // CanvasNode[] - kept as unknown to avoid circular deps
  createdAt: string;
}

export interface DesignState {
  activeTheme: ThemeTokens;
  activeDesignSystem: DesignSystemId;
  savedLayouts: SavedLayout[];
  lastUpdatedBy: string;
  version: number;
}

export interface DesignContextValue {
  state: DesignState;
  isConnected: boolean;
  isLoading: boolean;
  publishTheme: (theme: ThemeTokens) => Promise<void>;
  publishDesignSystem: (id: DesignSystemId) => Promise<void>;
  publishLayouts: (layouts: SavedLayout[]) => Promise<void>;
}
