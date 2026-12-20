import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // "standalone" — samodzielny serwer Node.js w .next/standalone (obraz Dockera)
  output: "standalone",
  poweredByHeader: false,
  // Aplikacja nie używa next/image, więc bez optymalizacji obrazów i bez sharp w obrazie
  images: { unoptimized: true },
  outputFileTracingExcludes: {
    "*": [
      "node_modules/sharp/**",
      "node_modules/@img/**",
      "node_modules/.pnpm/sharp@*/**",
      "node_modules/.pnpm/@img+*/**",
    ],
  },
};

export default nextConfig;
