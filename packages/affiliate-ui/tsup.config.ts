import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "partner-list": "src/partner-list.tsx",
    "partner-form": "src/partner-form.tsx",
    "partner-detail": "src/partner-detail.tsx",
    pipeline: "src/pipeline.tsx",
    dashboard: "src/dashboard.tsx",
    outreach: "src/outreach.tsx",
    directory: "src/directory.tsx",
    "bulk-actions": "src/bulk-actions.tsx",
    "promotion-calendar": "src/promotion-calendar.tsx",
    "campaign-templates": "src/campaign-templates.tsx",
    "alert-list": "src/alert-list.tsx",
  },
  format: ["esm"],
  dts: true,
  sourcemap: true,
  clean: true,
  external: [
    "react",
    "react-dom",
    "react/jsx-runtime",
    "lucide-react",
  ],
  esbuildOptions(options) {
    options.jsx = "automatic";
  },
});
