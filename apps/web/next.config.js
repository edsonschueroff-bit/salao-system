/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: [
    '@salon-system/ui',
    '@salon-system/api',
    '@salon-system/database',
  ],
  experimental: {
    serverComponentsExternalPackages: ['@prisma/client'],
  },
  images: {
    domains: ['localhost'],
  },
}

module.exports = nextConfig
