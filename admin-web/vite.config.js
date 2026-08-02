import { defineConfig } from "vite";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root,
  server: {
    host: "127.0.0.1",
    port: 5174,
    proxy: {
      "/admin/v1": "http://localhost:8080",
      "/api/v1": "http://localhost:8080",
      "/business": {
        target: "http://127.0.0.1:9000",
        changeOrigin: true,
      },
      "/healthz": "http://localhost:8080",
      "/readyz": "http://localhost:8080",
    },
  },
});
