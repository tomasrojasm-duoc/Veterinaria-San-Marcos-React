import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const proxy = { "/api": { target: env.API_TARGET || "http://127.0.0.1:8080", changeOrigin: true } };
  return {
    plugins: [react()],
    server: { proxy },
    preview: { proxy },
    test: {
      globals: true,
      environment: "jsdom",
      setupFiles: "./src/setupTests.js",
      coverage: {
        provider: "v8",
        include: ["src/**/*.{js,jsx}"],
        exclude: ["src/main.jsx", "src/setupTests.js", "src/**/*.test.{js,jsx}"],
        reporter: ["text", "html"],
      },
    },
  };
});
