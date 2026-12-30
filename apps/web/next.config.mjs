/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === 'production'

const nextConfig = {
  ...(isProd ? { output: 'export' } : {}),
  images: { unoptimized: true },
  distDir: process.env.NODE_ENV === 'development' ? '.next-dev' : '.next',
  ...(!isProd
    ? {
        async headers() {
          return [
            {
              source: '/(.*)',
              headers: [
                { key: 'X-Frame-Options', value: 'DENY' },
                { key: 'X-Content-Type-Options', value: 'nosniff' },
                { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
                { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' },
                {
                  key: 'Link',
                  value:
                    '<https://farouktechworld.com/llms.txt>; rel="alternate"; type="text/markdown", <https://farouktechworld.com/llms-full.txt>; rel="describedby"; type="text/markdown"',
                },
              ],
            },
          ]
        },
        async rewrites() {
          return [
            { source: '/admin', destination: 'http://localhost:5174/admin/' },
            { source: '/admin/:path*', destination: 'http://localhost:5174/admin/:path*' },
            { source: '/secretary/:path*', destination: 'http://localhost:5174/secretary/:path*' },
            { source: '/technician/:path*', destination: 'http://localhost:5174/technician/:path*' },
          ]
        },
      }
    : {}),
}

export default nextConfig
