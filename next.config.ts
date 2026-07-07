import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    optimizePackageImports: ['recharts', 'lucide-react', 'swr', 'drizzle-orm'],
  }
};

export default nextConfig;
