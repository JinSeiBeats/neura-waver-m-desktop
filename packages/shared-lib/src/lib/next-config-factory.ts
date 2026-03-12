import type { NextConfig } from "next";
import path from "path";

interface FinderNextConfigOptions {
  /** The app's __dirname -- used to compute outputFileTracingRoot */
  dirname: string;
  /** Extra image hostnames to allow (on top of igo3d, media-amazon, ssl-images-amazon) */
  imageDomains?: string[];
  /** Extra packages for serverExternalPackages (on top of lighthouse, chrome-launcher) */
  extraServerPackages?: string[];
  /** Extra packages for transpilePackages (on top of @mw/shared-lib, @mw/product-config) */
  extraTranspilePackages?: string[];
}

/**
 * Common image hostnames used by all Finder apps.
 * These appear in both `images.remotePatterns` and the CSP `img-src` directive.
 */
const BASE_IMAGE_HOSTNAMES = [
  "www.igo3d.com",
  "m.media-amazon.com",
  "images-eu.ssl-images-amazon.com",
];

/**
 * Common server-external packages used by all Finder apps.
 */
const BASE_SERVER_EXTERNAL_PACKAGES = ["lighthouse", "chrome-launcher"];

/**
 * Common transpile packages used by all Finder apps.
 */
const BASE_TRANSPILE_PACKAGES = ["@mw/shared-lib", "@mw/product-config"];

/**
 * Creates a fully configured NextConfig for a Finder app.
 *
 * Includes: output standalone, security headers, CSP, image config,
 * server external packages, file tracing, and experimental settings.
 *
 * @example
 * ```ts
 * // Simple (no extras)
 * const nextConfig = createFinderNextConfig({ dirname: __dirname });
 *
 * // With extras
 * const nextConfig = createFinderNextConfig({
 *   dirname: __dirname,
 *   imageDomains: ["cdn.shopify.com", "colorfabb.com"],
 *   extraServerPackages: ["@imgly/background-removal-node"],
 * });
 * ```
 */
export function createFinderNextConfig(
  options: FinderNextConfigOptions
): NextConfig {
  const {
    dirname,
    imageDomains = [],
    extraServerPackages = [],
    extraTranspilePackages = [],
  } = options;

  const allImageHostnames = [...BASE_IMAGE_HOSTNAMES, ...imageDomains];
  const allServerExternalPackages = [
    ...BASE_SERVER_EXTERNAL_PACKAGES,
    ...extraServerPackages,
  ];
  const allTranspilePackages = [
    ...BASE_TRANSPILE_PACKAGES,
    ...extraTranspilePackages,
  ];

  const umamiUrl = process.env.NEXT_PUBLIC_UMAMI_URL ?? "";

  // Build CSP img-src with all allowed image domains
  const imgSrcDomains = allImageHostnames
    .map((h) => `https://${h}`)
    .join(" ");

  const nextConfig: NextConfig = {
    output: "standalone",
    outputFileTracingRoot: path.join(dirname, "../../"),
    transpilePackages: allTranspilePackages,
    outputFileTracingIncludes: {
      "/*": ["./messages/**/*"],
    },
    poweredByHeader: false,
    images: {
      remotePatterns: allImageHostnames.map((hostname) => ({
        protocol: "https" as const,
        hostname,
      })),
    },
    serverExternalPackages: allServerExternalPackages,
    experimental: {
      serverActions: {
        bodySizeLimit: "10mb",
      },
    },
    async headers() {
      return [
        {
          source: "/(.*)",
          headers: [
            {
              key: "X-Frame-Options",
              value: "DENY",
            },
            {
              key: "X-Content-Type-Options",
              value: "nosniff",
            },
            {
              key: "Referrer-Policy",
              value: "strict-origin-when-cross-origin",
            },
            {
              key: "Permissions-Policy",
              value: "camera=(), microphone=(), geolocation=()",
            },
            {
              key: "X-DNS-Prefetch-Control",
              value: "on",
            },
            {
              key: "Strict-Transport-Security",
              value: "max-age=31536000; includeSubDomains",
            },
            {
              key: "Content-Security-Policy",
              value: [
                "default-src 'self'",
                `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}${umamiUrl ? ` ${umamiUrl}` : ""}`,
                "style-src 'self' 'unsafe-inline'",
                `img-src 'self' data: blob: ${imgSrcDomains}`,
                "font-src 'self'",
                `connect-src 'self' https://auth.finderfinder.org${umamiUrl ? ` ${umamiUrl}` : ""}`,
                "frame-ancestors 'none'",
                "base-uri 'self'",
                "form-action 'self' https://auth.finderfinder.org",
              ].join("; "),
            },
          ],
        },
      ];
    },
  };

  return nextConfig;
}
