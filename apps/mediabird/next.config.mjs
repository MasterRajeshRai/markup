/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@headless/core'],
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  experimental: {
    agentUpgrade: false,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'https',
        hostname: 'www.mediabirdmag.com',
      },
      {
        protocol: 'https',
        hostname: 'mediabirdmag.com',
      },
      {
        protocol: 'https',
        hostname: 'secure.gravatar.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'm.media-amazon.com',
      },
      {
        protocol: 'https',
        hostname: '*.media-amazon.com',
      },
    ],
  },
  // Permanent redirects to preserve legacy URLs if necessary
  async redirects() {
    return [
      {
        source: '/feed',
        destination: '/api/rss',
        permanent: true,
      },
      {
        source: '/feed/',
        destination: '/api/rss',
        permanent: true,
      },
    ];
  },
  // Seamlessly proxy /api/v1/fashion to admin CMS backend
  async rewrites() {
    return [
      // Direct article slug aliases for blog, blogs, posts, and articles subpaths
      {
        source: '/blog',
        destination: '/articles',
      },
      {
        source: '/blogs',
        destination: '/articles',
      },
      {
        source: '/posts',
        destination: '/articles',
      },
      {
        source: '/blog/:slug',
        destination: '/:slug',
      },
      {
        source: '/blogs/:slug',
        destination: '/:slug',
      },
      {
        source: '/post/:slug',
        destination: '/:slug',
      },
      {
        source: '/posts/:slug',
        destination: '/:slug',
      },
      {
        source: '/articles/:slug',
        destination: '/:slug',
      },
      {
        source: '/uploads/:path*',
        destination: `${(process.env.CMS_BASE_URL || 'http://localhost:3000/api/v1').replace(/\/api\/v1\/?$/, '')}/uploads/:path*`,
      },
      {
        source: '/api/v1/:path*',
        destination: `${process.env.CMS_BASE_URL || 'http://localhost:3000/api/v1'}/:path*`,
      },
      {
        source: '/uploads/:path*',
        destination: `${process.env.CMS_BASE_URL || 'http://localhost:3000'}/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;
