import type { NextConfig } from 'next';

const config: NextConfig = {
  // Control panel uploads pass through the middleware. The largest kind allowed, a video, is 25 MB.
  experimental: { middlewareClientMaxBodySize: '27mb' },
};

export default config;
