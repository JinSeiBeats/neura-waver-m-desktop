import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "components/atoms/index": "src/components/atoms/index.ts",
    "components/molecules/index": "src/components/molecules/index.ts",
    "components/organisms/index": "src/components/organisms/index.ts",
    "components/templates/index": "src/components/templates/index.ts",
    "theme/index": "src/theme/index.ts",
    "hooks/index": "src/hooks/index.ts",
    "crowds-specific": "src/crowds-specific.ts",
  },
  format: ["esm", "cjs"],
  target: "es2022",
  dts: false, // TODO: Enable when @mw/ui types are available
  splitting: true,
  sourcemap: true,
  clean: true,
  outDir: "dist",
  external: [
    // React ecosystem
    "react",
    "react-dom",
    "next",
    "next/link",
    "next/navigation",
    "next/image",
    "tailwindcss",
    // @mw/ui - workspace dependency
    "@mw/ui",
    // Radix UI dependencies (all)
    /^@radix-ui\/.*/,
    // Optional dependencies (Stripe, MUI)
    "@stripe/react-stripe-js",
    "@stripe/stripe-js",
    "@mui/material",
    "@emotion/react",
    "@emotion/styled",
    // Other optional
    "recharts",
    "framer-motion",
    "html2canvas",
    "mui-tel-input",
    "react-otp-input",
    // Additional externals
    "sonner",
    "zod",
    "react-icons",
    /^react-icons\/.*/,
    "country-state-city",
    "date-fns",
    "clsx",
    "tailwind-merge",
    "class-variance-authority",
    "lucide-react",
  ],
  esbuildOptions(options) {
    options.jsx = "automatic";
  },
});
