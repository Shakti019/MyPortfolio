import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // reactCompiler: true, // Temporarily disabled to debug hydration
  images: {
    domains: ['res.cloudinary.com'],
    // Use remotePatterns for Next.js 14+ if preferred, but domains is still simple
  },
};

export default nextConfig;
