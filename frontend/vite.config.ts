import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// In development the app calls the API with a relative path ("/invoice_data")
// and Vite forwards it to the FastAPI server. This avoids CORS, which the
// backend does not configure.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const proxyTarget = env.VITE_DEV_PROXY_TARGET || "http://127.0.0.1:8000";

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      proxy: {
        "/invoice_data": {
          target: proxyTarget,
          changeOrigin: true,
        },
      },
    },
  };
});
