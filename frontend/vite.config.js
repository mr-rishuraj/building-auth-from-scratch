import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true, // the backend only accepts requests from this port
    proxy: {
      // /api/notes on this server is passed on to /notes on the backend
      "/api": {
        target: "http://localhost:7777",
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
});
