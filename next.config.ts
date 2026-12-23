import type { NextConfig } from 'next'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const previewURL = (() => {
  try { return process.env.FIGMA_PUBLIC_URL ? new URL(process.env.FIGMA_PUBLIC_URL) : undefined }
  catch { return undefined }
})()

const config: NextConfig = {
  output: 'standalone',
  turbopack: { root: dirname },
  images: { unoptimized: true },
  allowedDevOrigins: previewURL ? [previewURL.hostname] : [],
  enablePrerenderSourceMaps: false,
  experimental: {
    cpus: 2,
    serverActions: { allowedOrigins: previewURL ? [previewURL.host] : [] },
  },
  env: { NEXT_PUBLIC_SITE_URL: process.env.FIGMA_PUBLIC_URL || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000' },
}

export default config
