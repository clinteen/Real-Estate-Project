// vite.config.mjs
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

// export default defineConfig({
//   plugins: [tailwindcss()],
//   publicDir: false,
//   build: {
//     outDir: "public",
//     rollupOptions: {
//       input: {
//         main: "src/js/index.js", // ← moved from public/js/index.js
//         style: "src/css/style.css",
//       },
//       output: {
//         assetFileNames: "css/style.css",
//         entryFileNames: "js/[name].js", // ← ensures JS still lands in public/js
//       },
//     },
//   },
// });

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
          if (name.endsWith(".css")) {
            return "css/style.css";
          }
          return "assets/[name]-[hash][extname]";
        },
        entryFileNames: "js/[name].js",
      },
    },
  },
});
