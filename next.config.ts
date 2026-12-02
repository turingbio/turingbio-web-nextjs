import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  // Lets a phone on the same Wi-Fi open the dev server by the PC's IP and still get hot reload.
  allowedDevOrigins: ['192.168.*.*'],
};

export default nextConfig;
