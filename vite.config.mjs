// vite.config.mjs
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss()],
  publicDir: false,
  build: {
    outDir: "dist",
    rollupOptions: {
      input: {
        main: "src/js/index.js",
        style: "src/css/style.css",
      },
      output: {
        assetFileNames: (assetInfo) => {
          const name = assetInfo.name ?? "";
          if (name === "style.css") {
            return "css/style.css";
          }
          return "assets/[name]-[hash][extname]";
        },
        entryFileNames: "js/[name].js",
      },
    },
  },
});
