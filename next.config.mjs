/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  allowedDevOrigins: ["*.trycloudflare.com"],
  images: {
    unoptimized: true,
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85, 90],
    minimumCacheTTL: 60,
  },
  // Ensure clean trailing-slash behavior and strict React checks
  reactStrictMode: true,
};

export default nextConfig;
