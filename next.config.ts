import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.hostinger.com',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8090',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '8090',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
      {
        source: '/images/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/(logo\\.png|favicon\\.png|favicon\\.ico|favicon-48x48\\.png|favicon-96x96\\.png|favicon-192x192\\.png|apple-touch-icon\\.png)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' },
        ],
      },
    ];
  },
  async rewrites() {
    const pocketbaseUrl = process.env.POCKETBASE_URL || 'http://127.0.0.1:8090';
    return [
      {
        source: '/hcgi/platform/:path*',
        destination: `${pocketbaseUrl}/:path*`,
      },
    ];
  },
};

export default nextConfig;
