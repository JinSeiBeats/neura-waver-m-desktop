import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    types: "src/types.ts",
    "logto-provider": "src/logto-provider.ts",
    "admin-auth": "src/admin-auth.ts",
  },
  format: ["esm", "cjs"],
  target: "es2022",
  dts: true,
  splitting: true,
  sourcemap: true,
  clean: true,
  outDir: "dist",
  external: [
    "next-auth",
    "next-auth/providers",
    "@auth/drizzle-adapter",
    "@auth/core",
    "@auth/core/jwt",
    "drizzle-orm",
    "next",
    "next/headers",
  ],
});
