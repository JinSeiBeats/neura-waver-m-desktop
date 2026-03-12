import type { DesignState, ThemeTokens } from './types';

export const DEFAULT_THEME: ThemeTokens = {
  name: 'Master Weaver',
  colors: {
    background: '0 0% 100%',
    foreground: '240 10% 3.9%',
    card: '0 0% 100%',
    'card-foreground': '240 10% 3.9%',
    primary: '262 83% 58%',
    'primary-foreground': '0 0% 98%',
    secondary: '240 4.8% 95.9%',
    'secondary-foreground': '240 5.9% 10%',
    accent: '240 4.8% 95.9%',
    'accent-foreground': '240 5.9% 10%',
    destructive: '0 84% 60%',
    'destructive-foreground': '0 0% 98%',
    border: '240 5.9% 90%',
    input: '240 5.9% 90%',
    ring: '262 83% 58%',
    muted: '240 4.8% 95.9%',
    'muted-foreground': '240 3.8% 46.1%',
    popover: '0 0% 100%',
    'popover-foreground': '240 10% 3.9%',
  },
  typography: {
    fontFamily: 'Inter, system-ui, sans-serif',
    fontFamilyMono: 'JetBrains Mono, monospace',
    fontSizeBase: '16px',
    fontSizeScale: 1.25,
  },
  spacing: {
    radius: '0.5rem',
    radiusScale: '1',
    spacingUnit: '0.25rem',
  },
  isDark: false,
};

export const DEFAULT_STATE: DesignState = {
  activeTheme: DEFAULT_THEME,
  activeDesignSystem: 'default',
  savedLayouts: [],
  lastUpdatedBy: 'system',
  version: 0,
};
