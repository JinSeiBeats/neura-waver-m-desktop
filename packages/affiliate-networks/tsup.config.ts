import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "adapters/impact": "src/adapters/impact.ts",
    "adapters/awin": "src/adapters/awin.ts",
    "adapters/amazon": "src/adapters/amazon.ts",
    "adapters/direct": "src/adapters/direct.ts",
  },
  format: ["esm", "cjs"],
  target: "es2022",
  dts: true,
  splitting: true,
  sourcemap: true,
  clean: true,
  outDir: "dist",
});
