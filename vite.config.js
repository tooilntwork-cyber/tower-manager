import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "/tower-manager/",

  plugins: [
    react(),

    VitePWA({
      registerType: "autoUpdate",

      manifest: {
        name: "TowerManager - إدارة الأبراج",
        short_name: "TowerManager",

        description:
          "برنامج إدارة الأبراج والإيرادات والمصروفات والشركاء والصندوق",

        lang: "ar",
        dir: "rtl",

        start_url: "/tower-manager/",
        scope: "/tower-manager/",

        display: "standalone",

        background_color: "#071426",
        theme_color: "#0b1f38",

        icons: [
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },

      workbox: {
        cleanupOutdatedCaches: true,

        globPatterns: [
          "**/*.{js,css,html,ico,png,svg,webp}",
        ],

        navigateFallback:
          "/tower-manager/index.html",
      },
    }),
  ],
});