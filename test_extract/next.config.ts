/** @type {import('next').NextConfig} */
const nextConfig = {
  // output: 'standalone',
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  async rewrites() {
    return [
      {
        source: '/uploads/:path*',
        destination: 'http://localhost:5000/uploads/:path*' // Proxy to backend
      },
      {
        source: '/api/:path*',
        destination: 'http://localhost:5000/api/:path*' // Proxy to backend
      }
    ]
  },
  env: {
    NEXT_PUBLIC_API_URL: '/api'
  }
};

export default nextConfig;
