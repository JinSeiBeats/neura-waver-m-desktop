/**
 * Fluent Design 2 Token System
 *
 * Microsoft Fluent Design language with semantic colors,
 * acrylic effects, and natural motion.
 *
 * @module packages/ui-fluent/theme/tokens
 */

/**
 * Fluent Design 2 Color Tokens
 */
export interface FluentColorTokens {
  // Brand colors
  brandBackground: string;
  brandBackgroundHover: string;
  brandBackgroundPressed: string;
  brandForeground: string;
  brandForegroundLink: string;

  // Neutral colors
  neutralBackground1: string;
  neutralBackground2: string;
  neutralBackground3: string;
  neutralBackground4: string;
  neutralBackground5: string;
  neutralBackground6: string;
  neutralBackgroundDisabled: string;
  neutralForeground1: string;
  neutralForeground2: string;
  neutralForeground3: string;
  neutralForeground4: string;
  neutralForegroundDisabled: string;
  neutralStroke1: string;
  neutralStroke2: string;
  neutralStroke3: string;
  neutralStrokeDisabled: string;

  // Status colors
  statusSuccessBackground: string;
  statusSuccessForeground: string;
  statusWarningBackground: string;
  statusWarningForeground: string;
  statusDangerBackground: string;
  statusDangerForeground: string;

  // Shadow colors
  shadowAmbient: string;
  shadowKey: string;
}

/**
 * Fluent Design 2 Typography
 */
export interface FluentTypography {
  caption1: TypographyStyle;
  caption2: TypographyStyle;
  body1: TypographyStyle;
  body2: TypographyStyle;
  subtitle1: TypographyStyle;
  subtitle2: TypographyStyle;
  title1: TypographyStyle;
  title2: TypographyStyle;
  title3: TypographyStyle;
  largeTitle: TypographyStyle;
  display: TypographyStyle;
}

export interface TypographyStyle {
  fontFamily: string;
  fontSize: string;
  fontWeight: number;
  lineHeight: string;
}

/**
 * Fluent Design 2 Motion
 */
export interface FluentMotion {
  easing: {
    accelerate: string;
    decelerate: string;
    linear: string;
    backEaseIn: string;
    backEaseOut: string;
    elastic: string;
  };
  duration: {
    ultraFast: string;
    faster: string;
    fast: string;
    normal: string;
    slow: string;
    slower: string;
  };
}

/**
 * Fluent Design 2 Effects (Acrylic, Shadows)
 */
export interface FluentEffects {
  shadow2: string;
  shadow4: string;
  shadow8: string;
  shadow16: string;
  shadow28: string;
  shadow64: string;
  acrylic: {
    background: string;
    backdropFilter: string;
  };
}

/**
 * Complete Fluent Design 2 Theme
 */
export interface FluentTheme {
  colors: {
    light: FluentColorTokens;
    dark: FluentColorTokens;
  };
  typography: FluentTypography;
  motion: FluentMotion;
  effects: FluentEffects;
  borderRadius: {
    none: string;
    small: string;
    medium: string;
    large: string;
    xLarge: string;
    circular: string;
  };
  spacing: {
    xxs: string;
    xs: string;
    sNudge: string;
    s: string;
    mNudge: string;
    m: string;
    l: string;
    xl: string;
    xxl: string;
    xxxl: string;
  };
}

/**
 * Fluent Design 2 Light Theme Colors
 */
export const fluentLightColors: FluentColorTokens = {
  // Brand
  brandBackground: '#0078D4',
  brandBackgroundHover: '#106EBE',
  brandBackgroundPressed: '#005A9E',
  brandForeground: '#0078D4',
  brandForegroundLink: '#0078D4',

  // Neutral
  neutralBackground1: '#FFFFFF',
  neutralBackground2: '#FAFAFA',
  neutralBackground3: '#F5F5F5',
  neutralBackground4: '#F0F0F0',
  neutralBackground5: '#E1E1E1',
  neutralBackground6: '#E1E1E1',
  neutralBackgroundDisabled: '#F0F0F0',
  neutralForeground1: '#242424',
  neutralForeground2: '#424242',
  neutralForeground3: '#616161',
  neutralForeground4: '#707070',
  neutralForegroundDisabled: '#BDBDBD',
  neutralStroke1: '#D1D1D1',
  neutralStroke2: '#E0E0E0',
  neutralStroke3: '#F0F0F0',
  neutralStrokeDisabled: '#E0E0E0',

  // Status
  statusSuccessBackground: '#DFF6DD',
  statusSuccessForeground: '#107C10',
  statusWarningBackground: '#FFF4CE',
  statusWarningForeground: '#797673',
  statusDangerBackground: '#FDE7E9',
  statusDangerForeground: '#A80000',

  // Shadows
  shadowAmbient: 'rgba(0, 0, 0, 0.12)',
  shadowKey: 'rgba(0, 0, 0, 0.14)',
};

/**
 * Fluent Design 2 Dark Theme Colors
 */
export const fluentDarkColors: FluentColorTokens = {
  // Brand
  brandBackground: '#2886DE',
  brandBackgroundHover: '#3595ED',
  brandBackgroundPressed: '#0078D4',
  brandForeground: '#2886DE',
  brandForegroundLink: '#479EF5',

  // Neutral
  neutralBackground1: '#292929',
  neutralBackground2: '#1F1F1F',
  neutralBackground3: '#141414',
  neutralBackground4: '#0A0A0A',
  neutralBackground5: '#000000',
  neutralBackground6: '#0A0A0A',
  neutralBackgroundDisabled: '#141414',
  neutralForeground1: '#FFFFFF',
  neutralForeground2: '#D6D6D6',
  neutralForeground3: '#ADADAD',
  neutralForeground4: '#999999',
  neutralForegroundDisabled: '#5C5C5C',
  neutralStroke1: '#666666',
  neutralStroke2: '#525252',
  neutralStroke3: '#3D3D3D',
  neutralStrokeDisabled: '#3D3D3D',

  // Status
  statusSuccessBackground: '#052505',
  statusSuccessForeground: '#54B054',
  statusWarningBackground: '#4A4400',
  statusWarningForeground: '#FCE100',
  statusDangerBackground: '#3B0509',
  statusDangerForeground: '#E37D80',

  // Shadows
  shadowAmbient: 'rgba(0, 0, 0, 0.24)',
  shadowKey: 'rgba(0, 0, 0, 0.28)',
};

/**
 * Fluent Design 2 Typography Defaults
 */
export const fluentTypography: FluentTypography = {
  caption1: {
    fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
    fontSize: '12px',
    fontWeight: 400,
    lineHeight: '16px',
  },
  caption2: {
    fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
    fontSize: '10px',
    fontWeight: 400,
    lineHeight: '14px',
  },
  body1: {
    fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
    fontSize: '14px',
    fontWeight: 400,
    lineHeight: '20px',
  },
  body2: {
    fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
    fontSize: '12px',
    fontWeight: 400,
    lineHeight: '16px',
  },
  subtitle1: {
    fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
    fontSize: '20px',
    fontWeight: 600,
    lineHeight: '28px',
  },
  subtitle2: {
    fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
    fontSize: '16px',
    fontWeight: 600,
    lineHeight: '22px',
  },
  title1: {
    fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
    fontSize: '28px',
    fontWeight: 600,
    lineHeight: '36px',
  },
  title2: {
    fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
    fontSize: '24px',
    fontWeight: 600,
    lineHeight: '32px',
  },
  title3: {
    fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
    fontSize: '20px',
    fontWeight: 600,
    lineHeight: '28px',
  },
  largeTitle: {
    fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
    fontSize: '40px',
    fontWeight: 600,
    lineHeight: '52px',
  },
  display: {
    fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
    fontSize: '68px',
    fontWeight: 600,
    lineHeight: '92px',
  },
};

/**
 * Fluent Design 2 Motion Defaults
 */
export const fluentMotion: FluentMotion = {
  easing: {
    accelerate: 'cubic-bezier(0.9, 0.1, 1, 0.2)',
    decelerate: 'cubic-bezier(0.1, 0.9, 0.2, 1)',
    linear: 'cubic-bezier(0, 0, 1, 1)',
    backEaseIn: 'cubic-bezier(0.6, -0.28, 0.735, 0.045)',
    backEaseOut: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
    elastic: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  },
  duration: {
    ultraFast: '50ms',
    faster: '100ms',
    fast: '150ms',
    normal: '200ms',
    slow: '300ms',
    slower: '500ms',
  },
};

/**
 * Fluent Design 2 Effects
 */
export const fluentEffects: FluentEffects = {
  shadow2: '0 1px 2px rgba(0, 0, 0, 0.14)',
  shadow4: '0 2px 4px rgba(0, 0, 0, 0.14)',
  shadow8: '0 4px 8px rgba(0, 0, 0, 0.14)',
  shadow16: '0 8px 16px rgba(0, 0, 0, 0.14)',
  shadow28: '0 14px 28px rgba(0, 0, 0, 0.14)',
  shadow64: '0 32px 64px rgba(0, 0, 0, 0.14)',
  acrylic: {
    background: 'rgba(255, 255, 255, 0.7)',
    backdropFilter: 'blur(30px) saturate(125%)',
  },
};

/**
 * Default Fluent Design 2 Theme
 */
export const defaultFluentTheme: FluentTheme = {
  colors: {
    light: fluentLightColors,
    dark: fluentDarkColors,
  },
  typography: fluentTypography,
  motion: fluentMotion,
  effects: fluentEffects,
  borderRadius: {
    none: '0px',
    small: '2px',
    medium: '4px',
    large: '6px',
    xLarge: '8px',
    circular: '9999px',
  },
  spacing: {
    xxs: '2px',
    xs: '4px',
    sNudge: '6px',
    s: '8px',
    mNudge: '10px',
    m: '12px',
    l: '16px',
    xl: '20px',
    xxl: '24px',
    xxxl: '32px',
  },
};
