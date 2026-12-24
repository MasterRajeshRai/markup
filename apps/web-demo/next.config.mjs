/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  async redirects() {
    return [
      { source: '/articles', destination: '/insights', permanent: true },
      { source: '/articles/:slug', destination: '/insights/:slug', permanent: true },
    ];
  },
};

export default nextConfig;
