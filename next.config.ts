import type { NextConfig } from "next";

// Penanda versi build. Alamat service worker memuatnya (/sw.js?v=...), jadi tiap deploy dianggap pembaruan oleh browser.
const BUILD = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 8) ?? String(Date.now());

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_BUILD: BUILD },
  // Build uji (NEXT_DIST_DIR=.next-uji) dipisah dari .next milik server dev, supaya keduanya tidak saling menimpa.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Izinkan membuka server dev dari HP lewat alamat jaringan lokal (tanpa ini, skrip halaman diblokir dan tombol tidak bekerja).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.16.*.*"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default nextConfig;
