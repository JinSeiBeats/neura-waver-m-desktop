/**
 * @mw/config ESLint preset for Next.js apps.
 *
 * Usage in consuming app's eslint.config.js:
 *   import nextjsConfig from "@mw/config/eslint/nextjs";
 *   export default [...nextjsConfig];
 *
 * Note: This is a minimal base. Apps can extend with additional rules.
 */
export default [
  {
    // Next.js apps should use eslint-config-next directly
    // This file provides the base ignores and settings
    ignores: [
      "node_modules/",
      ".next/",
      "out/",
      "dist/",
      ".turbo/",
      "coverage/",
    ],
  },
];
