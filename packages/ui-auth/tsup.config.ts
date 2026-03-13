import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
  },
  format: ["esm", "cjs"],
  target: "es2022",
  dts: true,
  splitting: true,
  sourcemap: true,
  clean: true,
  outDir: "dist",
  banner: {
    js: '"use client";',
  },
  external: [
    "react",
    "react-dom",
    "next",
    "next/navigation",
    "next-auth",
    "next-auth/react",
    "@auth/core",
  ],
});
