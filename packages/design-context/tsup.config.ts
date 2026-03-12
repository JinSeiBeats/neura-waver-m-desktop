import { defineConfig } from "tsup";

export default defineConfig([
  // Client entry — includes React context, hooks, provider
  {
    entry: { index: "src/index.ts" },
    format: ["esm", "cjs"],
    target: "es2022",
    dts: true,
    splitting: true,
    sourcemap: true,
    clean: true,
    outDir: "dist",
    external: ["react"],
    banner: { js: '"use client";' },
  },
  // Server entry — types, defaults, HTTP client only (NO React)
  {
    entry: { server: "src/server.ts" },
    format: ["esm", "cjs"],
    target: "es2022",
    dts: true,
    splitting: false,
    sourcemap: true,
    clean: false,
    outDir: "dist",
    external: ["react"],
  },
]);
