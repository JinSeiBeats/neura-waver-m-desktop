/**
 * Standard security headers for Master Weaver ecosystem apps.
 * Used in Next.js config headers() function or as middleware.
 */

export interface CspOptions {
  /** Additional image source domains (e.g. ["cdn.shopify.com"]) */
  imageDomains?: string[];
  /** Auth endpoint URL (default: "https://auth.finderfinder.org") */
  authEndpoint?: string;
  /** Umami analytics URL (optional) */
  umamiUrl?: string;
  /** Whether to allow unsafe-eval in script-src (for development) */
  isDevelopment?: boolean;
}

const BASE_IMAGE_DOMAINS = [
  "www.igo3d.com",
  "m.media-amazon.com",
  "images-eu.ssl-images-amazon.com",
];

/**
 * Build Content-Security-Policy directive string.
 */
export function buildCspDirectives(options: CspOptions = {}): string {
  const {
    imageDomains = [],
    authEndpoint = "https://auth.finderfinder.org",
    umamiUrl = "",
    isDevelopment = false,
  } = options;

  const allImageDomains = [...BASE_IMAGE_DOMAINS, ...imageDomains];
  const imgSrcDomains = allImageDomains.map((h) => `https://${h}`).join(" ");

  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}${umamiUrl ? ` ${umamiUrl}` : ""}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${imgSrcDomains}`,
    "font-src 'self'",
    `connect-src 'self' ${authEndpoint}${umamiUrl ? ` ${umamiUrl}` : ""}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    `form-action 'self' ${authEndpoint}`,
  ].join("; ");
}

/**
 * Standard security headers array for Next.js headers() config.
 */
export function securityHeaders(
  cspOptions?: CspOptions,
): Array<{ key: string; value: string }> {
  return [
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    {
      key: "Referrer-Policy",
      value: "strict-origin-when-cross-origin",
    },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=()",
    },
    { key: "X-DNS-Prefetch-Control", value: "on" },
    {
      key: "Strict-Transport-Security",
      value: "max-age=31536000; includeSubDomains",
    },
    {
      key: "Content-Security-Policy",
      value: buildCspDirectives(cspOptions),
    },
  ];
}
