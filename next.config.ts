import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Allow requests from GitHub Codespaces
      allowedOrigins: ["localhost:3000", "*.github.dev", "*.app.github.dev"],
    },
  },
};

export default nextConfig;