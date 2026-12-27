import type { NextConfig } from 'next'

const isStatic = process.env.NEXT_PUBLIC_STATIC_EXPORT === '1' || process.env.CF_PAGES === '1'
const config: NextConfig = {
  env: { NEXT_PUBLIC_STATIC_EXPORT: isStatic ? '1' : '0' },
  devIndicators: false,
  poweredByHeader: false,
  turbopack: { root: process.cwd() },
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  ...(isStatic
    ? {
        output: 'export',
        trailingSlash: true,
        // All page files are TSX. The server-only POST route is a .ts file.
        pageExtensions: ['tsx'],
      }
    : {
        async headers() {
          return ['/media/:path*', '/journey/:path*', '/focus/:path*'].map((source) => ({
            source,
            headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
          }))
        },
      }),
}

export default config
