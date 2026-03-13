import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "product-config": "src/product-config.ts",
    "device-config": "src/device-config.ts",
  },
  format: ["esm", "cjs"],
  target: "es2022",
  dts: true,
  splitting: true,
  sourcemap: true,
  clean: true,
  outDir: "dist",
});
