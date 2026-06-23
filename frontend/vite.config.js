import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

const resolvePath = (relativePath) =>
  fileURLToPath(new URL(relativePath, import.meta.url));

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env variables so we can use them inside the config
  const env = loadEnv(mode, process.cwd(), "");
  const apiBaseUrl = env.VITE_API_BASE_URL || "http://localhost:5000";

  return {
    plugins: [react()],

    resolve: {
      alias: {
        "@": resolvePath("./src"),
        "@components": resolvePath("./src/components"),
        "@pages": resolvePath("./src/pages"),
        "@layouts": resolvePath("./src/layouts"),
        "@store": resolvePath("./src/store"),
        "@services": resolvePath("./src/services"),
        "@types": resolvePath("./src/types"),
        "@utils": resolvePath("./src/utils"),
        "@hooks": resolvePath("./src/hooks"),
        "@mock": resolvePath("./src/mock"),
        "@lib": resolvePath("./src/lib"),
      },
    },

    build: {
      rollupOptions: {
        output: {
          // Split vendor libraries into separate chunks for better caching
          manualChunks: {
            "vendor-react": ["react", "react-dom", "react-router-dom"],
            "vendor-charts": ["recharts"],
            "vendor-forms": ["react-hook-form", "@hookform/resolvers", "zod"],
            "vendor-state": ["zustand"],
            "vendor-http": ["axios"],
            "vendor-icons": ["lucide-react"],
          },
        },
      },
    },

    server: {
      port: 5173,
      /**
       * Proxy /api/* to the .NET backend in development.
       *
       * When VITE_API_MODE=mock this proxy is never hit because all
       * calls stay in-browser. When you switch to real mode the browser
       * sends requests to localhost:5173/api/... and Vite forwards them
       * to your .NET API — no CORS issues during development.
       */
      proxy: {
        "/api": {
          target: apiBaseUrl.replace(/\/api$/, ""), // strip trailing /api if present
          changeOrigin: true,
          secure: false,
          // Uncomment when .NET uses HTTPS with a self-signed cert in dev:
          // rejectUnauthorized: false,
        },
      },
    },
  };
});
