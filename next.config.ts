import type { NextConfig } from "next";

const backend = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Set once for this revision on its Moscow publication day. Keep it on later rebuilds.
const effectiveDate = process.env.NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE;
if (effectiveDate && (!/^\d{4}-\d{2}-\d{2}$/.test(effectiveDate) ||
    !Number.isFinite(Date.parse(effectiveDate)) ||
    new Date(effectiveDate).toISOString().slice(0, 10) !== effectiveDate)) {
  throw new Error("NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE must be a calendar date (YYYY-MM-DD).");
}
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
