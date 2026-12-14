import type { NextConfig } from "next";

const backend = process.env.NEXT_PUBLIC_SUPABASE_URL;
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  poweredByHeader: false,
  images: {
    unoptimized: true,
    remotePatterns: backend ? [new URL("/storage/v1/object/public/site-media/**", backend)] : [],
  },
};

export default nextConfig;
