import type { NextConfig } from 'next';
import { blobHost } from './lib/pictures';

const blob = blobHost();

const config: NextConfig = {
  // Control panel uploads pass through the middleware. The largest kind allowed, a video, is 25 MB.
  experimental: { middlewareClientMaxBodySize: '27mb' },
  images: {
    localPatterns: [{ pathname: '/uploads/**', search: '' }],
    remotePatterns: blob ? [{ protocol: 'https', hostname: blob, pathname: '/uploads/**' }] : [],
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [96, 256, 384],
    formats: ['image/webp'],
    // Every upload gets a new name, so a resized copy never goes out of date.
    minimumCacheTTL: 31536000,
  },
};

export default config;
