import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Plain files in ./out: no server, functions or database to run.
  output: 'export',
  reactStrictMode: true,
  images: { unoptimized: true },
};

export default nextConfig;
