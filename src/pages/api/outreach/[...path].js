/**
 * PR & Outreach back end, served from the admin's own domain (no separate server).
 * The code lives in nq-outreach and is bundled into server/outreach/handler.js (`npm run bundle:admin` there).
 * Everything under /api/outreach/* is handed to it; it has its own sign-in and role checks.
 */
import { waitUntil } from '@vercel/functions'
import { resolvePublicApiBaseUrl } from 'src/utils/vercelEnv'

// Set before the bundle loads: it must read the host's environment only, and talk to the same API the admin does.
process.env.OUTREACH_EMBEDDED = '1'
if (!process.env.ADMIN_API_BASE_URL) process.env.ADMIN_API_BASE_URL = resolvePublicApiBaseUrl()

// Express reads the request body itself.
export const config = {
  api: { bodyParser: false, externalResolver: true },
  // 60 is the longest every Vercel plan accepts. Raise it (up to 300) if the project's plan allows, so long agent runs finish.
  maxDuration: 60
}

const { createEmbedded } = require('../../../../server/outreach/handler')

const handle = createEmbedded({
  prefix: '/api/outreach',
  // Agent runs keep working after the response is sent.
  background: work => waitUntil(work)
})

export default function handler(req, res) {
  return handle(req, res)
}
