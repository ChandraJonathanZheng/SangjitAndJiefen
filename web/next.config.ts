import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The repo root has the app's own lockfile; this folder is its own project.
  turbopack: { root: __dirname },
};

export default nextConfig;
