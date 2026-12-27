import react from "@vitejs/plugin-react";
import { msw } from "msw/vite";
import { coverageConfigDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  base: "/atkit/",
  plugins: [
    msw(),
    react(),
  ],
  resolve: {
    tsconfigPaths: true,
  },
  server: {
    open: true,
    port: 3000,
  },
  test: {
    globals: true,
    environment: "jsdom",
    coverage: {
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/index.tsx",
        "src/assets/js/**",
        "src/devtools/**",
        "src/data/api/mocks/**",
        "src/data/build/**",
        "**/types.ts",
        ...coverageConfigDefaults.exclude
      ],
      thresholds: {
        branches: 90,
        functions: 90,
        lines: 90,
        statements: 90,
      },
    },
  },
  build: {
    outDir: "build",
  },
});
