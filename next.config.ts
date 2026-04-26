import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow loopback for dev resources. Next 16 blocks cross-origin dev requests
  // by default; add more origins here if you access the dev server from another host.
  allowedDevOrigins: ["127.0.0.1"],
};

export default nextConfig;
