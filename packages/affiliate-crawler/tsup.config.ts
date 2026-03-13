import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    scrapers: "src/scrapers/index.ts",
    analyzer: "src/analyzer/index.ts",
    pipeline: "src/pipeline.ts",
  },
  format: ["esm", "cjs"],
  target: "es2022",
  dts: true,
  splitting: true,
  sourcemap: true,
  clean: true,
  outDir: "dist",
});
