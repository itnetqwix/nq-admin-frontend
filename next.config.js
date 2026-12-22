/* eslint-disable @typescript-eslint/no-var-requires */
const path = require('path')
const { withSentryConfig } = require('@sentry/nextjs/config')

/** @type {import('next').NextConfig} */

const nextConfig = {
  // The embedded outreach server (server/outreach/handler.js) is already minified; a second pass breaks the MongoDB client in it.
  experimental: { serverMinification: false },
  trailingSlash: true,
  reactStrictMode: false,
  eslint: {
    // Materialize template has many lint warnings; don't block security dep trains.
    ignoreDuringBuilds: true
  },
  // The older CMS pages were duplicates of the main Banners and Tips pages. Keep their addresses
  // working (bookmarks, old links) by sending them to the canonical ones.
  async redirects() {
    return [
      // `/` is the only root redirect; pages/index.js no longer exists.
      { source: '/', destination: '/home', permanent: false },
      // Auth pages used to live under /pages/. Backend emails issued earlier still link here (query is kept).
      { source: '/pages/mfa-enroll', destination: '/mfa-enroll', permanent: true },
      { source: '/pages/reset-password', destination: '/reset-password', permanent: true },
      // Retired ops sub-routes now live as tabs of the Ops center (other query params are forwarded).
      { source: '/apps/ops-logs', destination: '/apps/ops?tab=events', permanent: false },
      { source: '/apps/logs', destination: '/apps/ops?tab=events', permanent: false },
      { source: '/apps/call-diagnostics', destination: '/apps/ops?tab=calls', permanent: false },
      { source: '/apps/platform-health', destination: '/apps/ops?tab=health', permanent: false },
      { source: '/apps/failed-jobs', destination: '/apps/ops?tab=jobs', permanent: false },
      { source: '/apps/cms/banners', destination: '/apps/banners', permanent: true },
      { source: '/apps/cms/tips', destination: '/apps/tips', permanent: true }
    ]
  },
  webpack: (config, { isServer }) => {
    // server/outreach/handler.js is already one finished file. Webpack must not rewrite it (it breaks the MongoDB client).
    config.module.noParse = [].concat(config.module.noParse || [], /server[\\/]outreach[\\/]handler\.js$/)
    if (isServer) {
      // The bundled outreach server (server/outreach/handler.js) uses the MongoDB client, which loads these optional
      // drivers only if they are installed. They are not, and not needed: leave them as run-time lookups.
      const optional = ['kerberos', '@mongodb-js/zstd', '@aws-sdk/credential-providers', 'gcp-metadata', 'snappy', 'socks', 'aws4', 'mongodb-client-encryption']
      config.externals = [...(Array.isArray(config.externals) ? config.externals : [config.externals].filter(Boolean)), ...optional.map(n => ({ [n]: `commonjs ${n}` }))]
    }
    config.resolve.alias = {
      ...config.resolve.alias,
      apexcharts: path.resolve(__dirname, './node_modules/apexcharts-clevision')
    }

    return config
  }
}

module.exports = withSentryConfig(nextConfig, {
  org: 'netqwix',
  project: 'admin-portal',
  // Source maps upload only when SENTRY_AUTH_TOKEN is set (CI); local builds skip it.
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  widenClientFileUpload: true,
  sourcemaps: { deleteSourcemapsAfterUpload: true },
  telemetry: false
})
