# Security Headers Standard

## Overview

All Next.js apps in the ecosystem MUST include standardized security headers. This rule defines the canonical configuration for CSP and other HTTP security headers.

## Content Security Policy (CSP)

### The correct pattern: dev-only `unsafe-eval`

`unsafe-eval` is required during development for Next.js Fast Refresh / React hot-reload, but MUST NEVER be shipped to production. The correct pattern uses a `NODE_ENV` check:

```ts
`script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}${umamiUrl ? ` ${umamiUrl}` : ""}`
```

### What NOT to do

NEVER hardcode `unsafe-eval` unconditionally:

```ts
// BAD - unsafe-eval is always on, even in production
`script-src 'self' 'unsafe-inline' 'unsafe-eval'`
```

This exposes production users to XSS via `eval()`, `Function()`, `setTimeout("string")`, and similar dynamic code execution. It weakens CSP to the point where an attacker who can inject a string can execute arbitrary JavaScript.

### Full CSP directive breakdown

| Directive | Value | Purpose |
|-----------|-------|---------|
| `default-src` | `'self'` | Fallback for all fetch directives |
| `script-src` | `'self' 'unsafe-inline'` + dev-only `'unsafe-eval'` + analytics domain | Allow inline scripts (Next.js needs this), eval only in dev |
| `style-src` | `'self' 'unsafe-inline'` | Allow inline styles (CSS-in-JS, Tailwind) |
| `img-src` | `'self' data: blob:` + allowed image domains | Allow images from self, data URIs, blobs, and explicit CDNs |
| `font-src` | `'self'` | Fonts from same origin only |
| `connect-src` | `'self'` + auth/analytics domains | XHR/fetch/WebSocket origins |
| `frame-ancestors` | `'none'` | Prevent embedding in iframes (equivalent to X-Frame-Options DENY) |
| `base-uri` | `'self'` | Prevent base tag hijacking |
| `form-action` | `'self'` + auth domain | Restrict form submission targets |

### Adding external domains

When an app needs to load resources from an external domain (CDN, analytics, auth provider), add the domain to the relevant CSP directive. Do NOT use wildcards (`*`). Be specific:

```ts
// Good: explicit domains
`connect-src 'self' https://auth.finderfinder.org https://analytics.example.com`

// Bad: wildcard
`connect-src 'self' https://*`
```

## Required Security Headers

Every Next.js app must return these headers on all routes (`source: "/(.*)"`) :

```ts
async headers() {
  const umamiUrl = process.env.NEXT_PUBLIC_UMAMI_URL ?? "";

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
            "img-src 'self' data: blob: {{IMG_DOMAINS}}",
            "font-src 'self'",
            `connect-src 'self' {{CONNECT_DOMAINS}}${umamiUrl ? ` ${umamiUrl}` : ""}`,
            "frame-ancestors 'none'",
            "base-uri 'self'",
            "form-action 'self' {{FORM_ACTION_DOMAINS}}",
          ].join("; "),
        },
      ],
    },
  ];
}
```

Replace `{{IMG_DOMAINS}}`, `{{CONNECT_DOMAINS}}`, and `{{FORM_ACTION_DOMAINS}}` with the app-specific external domains.

## Header-by-header reference

| Header | Required Value | Purpose |
|--------|---------------|---------|
| `X-Frame-Options` | `DENY` | Prevent clickjacking. Use `SAMEORIGIN` only if the app genuinely needs to be framed by itself. |
| `X-Content-Type-Options` | `nosniff` | Prevent MIME-type sniffing |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Send origin on cross-origin, full URL on same-origin |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Disable sensitive browser APIs unless explicitly needed |
| `X-DNS-Prefetch-Control` | `on` | Allow DNS prefetching for performance |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | Force HTTPS for 1 year including subdomains |
| `Content-Security-Policy` | See CSP section above | Restrict resource loading origins |

## Additional requirements

- `poweredByHeader: false` must be set in `NextConfig` to suppress the `X-Powered-By: Next.js` header.
- Auth-related apps (e.g., finder-auth) that use `SAMEORIGIN` for `X-Frame-Options` must document why.
- ODYN apps that currently lack security headers entirely must add them.

## Auditor

The `security` auditor in `audit/src/auditors/` checks for these patterns. Violations are reported as:
- **critical**: `unsafe-eval` always-on in production CSP
- **warning**: missing security headers, missing CSP directives
- **info**: `X-Frame-Options: SAMEORIGIN` instead of `DENY`
