import path from "path";
import { defineConfig } from "vitest/config";
export default defineConfig({
  resolve: { alias: { "@shared": path.resolve("shared"), "@": path.resolve("client/src") } },
  test: { include: ["tests/**/*.test.ts"], environment: "node" },
});
