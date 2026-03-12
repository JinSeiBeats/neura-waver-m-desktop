/**
 * @mw/config PostCSS preset for Tailwind CSS v4.
 *
 * Usage in consuming app's postcss.config.mjs:
 *   export { default } from "@mw/config/postcss";
 *
 * Or import and extend:
 *   import baseConfig from "@mw/config/postcss";
 *   export default { ...baseConfig, plugins: { ...baseConfig.plugins, autoprefixer: {} } };
 */
export default {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
