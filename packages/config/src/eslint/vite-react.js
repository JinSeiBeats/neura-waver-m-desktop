/**
 * @mw/config ESLint preset for Vite + React SPAs.
 *
 * Usage in consuming app's eslint.config.js:
 *   import viteReactConfig from "@mw/config/eslint/vite-react";
 *   export default [...viteReactConfig];
 */
export default [
  {
    ignores: [
      "node_modules/",
      "dist/",
      ".turbo/",
      "coverage/",
    ],
  },
];
