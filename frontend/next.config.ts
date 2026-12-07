import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    // Las fotos de las tarjetas viajan por la server action (máx. 4 MB; Vercel admite 4,5 MB).
    serverActions: { bodySizeLimit: '4.5mb' },
  },
  transpilePackages: ['@you-english/shared'],
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
