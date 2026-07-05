import type { NextConfig } from "next";

const frontendDomain = process.env.FRONTEND_DOMAIN ?? "artru.gallery";
const backendDomain = process.env.BACKEND_DOMAIN ?? "fitting.artru.gallery";

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: ["@libsql/client", "@libsql/win32-x64-msvc", "pdfkit"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      { protocol: "http", hostname: "localhost", pathname: "/**" },
      { protocol: "https", hostname: "localhost", pathname: "/**" },
      { protocol: "http", hostname: "127.0.0.1", pathname: "/**" },
      { protocol: "https", hostname: "127.0.0.1", pathname: "/**" },
      { protocol: "https", hostname: frontendDomain, pathname: "/**" },
      { protocol: "http", hostname: frontendDomain, pathname: "/**" },
      { protocol: "https", hostname: backendDomain, pathname: "/**" },
      { protocol: "http", hostname: backendDomain, pathname: "/**" },
    ],
  },
  async rewrites() {
    const fittingUrl = process.env.FITTING_API_URL ?? "http://127.0.0.1:8000";
    return [
      {
        source: "/fitting-api/:path*",
        destination: `${fittingUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;