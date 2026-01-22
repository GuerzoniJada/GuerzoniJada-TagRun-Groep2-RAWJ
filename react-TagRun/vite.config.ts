import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [reactRouter(), tailwindcss(), tsconfigPaths()],
  // Dev proxy to avoid CORS issues when calling the backend from localhost
  server: {
    proxy: {
      "/api": {
        target: "http://172.30.248.104:8000",
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
      // Proxy Socket.IO (WS + polling)
      "/socket.io": {
        target: "http://172.30.248.104:8000",
        changeOrigin: true,
        secure: false,
        ws: true,
      },
    },
  },
});
