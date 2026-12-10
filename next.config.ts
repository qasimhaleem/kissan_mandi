import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'kissanmandi.onrender.com',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/login',
        destination: '/marketplace?auth=login#auth',
        permanent: false,
      },
      {
        source: '/register',
        destination: '/marketplace?auth=signup#auth',
        permanent: false,
      },
      {
        source: '/contact',
        destination: '/about#contact',
        permanent: false,
      },
      {
        source: '/how-it-works',
        destination: '/#how-it-works',
        permanent: false,
      },
      {
        source: '/mission',
        destination: '/about',
        permanent: false,
      },
      {
        source: '/farmers',
        destination: '/marketplace?auth=signup&role=farmer#auth',
        permanent: false,
      },
      {
        source: '/buyers',
        destination: '/marketplace?auth=signup&role=buyer#auth',
        permanent: false,
      },
      {
        source: '/farmer/post',
        destination: '/farmer?tab=add',
        permanent: false,
      },
      {
        source: '/farmer/bids',
        destination: '/farmer?tab=bids',
        permanent: false,
      },
      {
        source: '/admin',
        destination: '/farmer',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
