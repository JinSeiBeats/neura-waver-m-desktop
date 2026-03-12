import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "tracking-client": "src/tracking-client.ts",
    types: "src/types.ts",
    "components/TrackingProvider": "src/components/TrackingProvider.tsx",
    "components/UmamiScript": "src/components/UmamiScript.tsx",
  },
  format: ["esm"],
  dts: true,
  sourcemap: true,
  clean: true,
  external: [
    "react",
    "react-dom",
    "next",
    "next/script",
    "next/navigation",
    "@mw/ui-consent",
  ],
  esbuildOptions(options) {
    options.jsx = "automatic";
  },
});
