import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "ConsentStoreProvider": "src/ConsentStoreProvider.tsx",
    types: "src/types.ts",
    "components/CookieConsent": "src/components/CookieConsent.tsx",
    "components/CookieSettings": "src/components/CookieSettings.tsx",
    "components/ScriptManager": "src/components/ScriptManager.tsx",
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
    "next-intl",
    "lucide-react",
    "zustand",
    "zustand/middleware",
  ],
  esbuildOptions(options) {
    options.jsx = "automatic";
  },
});
