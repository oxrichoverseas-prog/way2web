/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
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
        destination: 'http://localhost:5005/uploads/:path*' // Proxy to backend
      },
      {
        source: '/api/:path*',
        destination: 'http://localhost:5005/api/:path*' // Proxy to backend
      }
    ]
  },
  env: {
    NEXT_PUBLIC_API_URL: 'https://way2vidyalaya.in/api'
  }
};

export default nextConfig;
