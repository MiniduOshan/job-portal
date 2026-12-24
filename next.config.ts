import type { NextConfig } from "next";

const pages = process.env.NEXT_PUBLIC_STATIC_EXPORT === "true";

const nextConfig: NextConfig = {
  output: pages ? "export" : "standalone",
  basePath: pages ? process.env.NEXT_PUBLIC_BASE_PATH : undefined,
  trailingSlash: pages,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "5mb",
    },
  },
};

export default nextConfig;
