import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "component-discovery/index": "src/component-discovery/index.ts",
    "code-generation/index": "src/code-generation/index.ts",
    "theme/index": "src/theme/index.ts",
    "components/index": "src/components/index.ts",
  },
  format: ["esm", "cjs"],
  target: "es2022",
  dts: true,
  splitting: true,
  sourcemap: true,
  clean: true,
  outDir: "dist",
  external: ["react", "typescript"],
});
