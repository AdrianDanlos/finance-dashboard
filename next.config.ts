import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/data',
        destination: '/manage',
        permanent: true,
      },
      {
        source: '/investments',
        destination: '/manage',
        permanent: true,
      },
    ]
  },
};

export default nextConfig;
