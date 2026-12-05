import express from 'express'
import { CODES } from './lib/codes.mjs'
import { sendStatus } from './lib/envelope.mjs'
import { createMessageCatalog, DEFAULT_LOCALE, isValidAcceptLanguage, negotiateLocale } from './lib/i18n.mjs'
import { createRateLimiter } from './lib/rateLimit.mjs'
import { ValidationError } from './lib/validate.mjs'
import { reportsRouter } from './routes/reports.mjs'

export const API_BASE = '/api/v1/jalsetu'

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)

function errorDocPage(code) {
  const { http, status, use } = CODES[code]
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${code} · JalSetu API</title><style>body{font:16px/1.5 system-ui,sans-serif;max-width:40rem;margin:3rem auto;padding:0 1rem;color:#142c2a}</style></head>
<body><h1>${code}</h1><p>HTTP ${http} · ${escapeHtml(status)}</p><p>${escapeHtml(use)}</p><p><a href="/docs">JalSetu API documentation</a></p></body></html>`
}

/**
 * @param {object} options
 * @param {object} options.store datastore (see server/store/*.mjs)
 * @param {string} [options.distDir] built frontend to serve
 * @param {Function[]} [options.docs] middleware for /docs (swagger-ui-express)
 */
export function createApp({
  store,
  distDir,
  docs,
  now = () => new Date(),
  rateLimit = { max: 10, windowMs: 60 * 60_000 },
  timeoutMs = 10_000,
  trustProxy = false,
  catalog = createMessageCatalog(store),
}) {
  const app = express()
  app.disable('x-powered-by')
  if (trustProxy) app.set('trust proxy', 1)
  app.use((_request, response, next) => {
    response.set('X-Content-Type-Options', 'nosniff')
    response.set('Referrer-Policy', 'strict-origin-when-cross-origin')
    next()
  })
  app.get('/healthz', (_request, response) => response.json({ status: 'ok' }))

  const api = express.Router()
  api.use((request, response, next) => {
    response.set('Cache-Control', 'no-store')
    const timer = setTimeout(() => {
      if (!response.headersSent) sendStatus(response, catalog, 'REQ408', response.locals.locale ?? DEFAULT_LOCALE)
    }, timeoutMs)
    response.on('close', () => clearTimeout(timer))
    response.on('finish', () => clearTimeout(timer))

    const header = request.get('Accept-Language')
    if (!isValidAcceptLanguage(header)) {
      response.locals.locale = DEFAULT_LOCALE
      return sendStatus(response, catalog, 'REQ400', DEFAULT_LOCALE, { field: 'Accept-Language' })
    }
    response.locals.locale = negotiateLocale(header)
    response.set('Content-Language', response.locals.locale)
    next()
  })
  api.use(express.json({ limit: '2kb' }))
  api.use(reportsRouter({ store, catalog, now, allowReport: createRateLimiter(rateLimit) }))
  api.use((request, response) => sendStatus(response, catalog, 'REQ404', response.locals.locale,
    { path: (request.baseUrl + request.path).slice(0, 200) }))
  api.use((error, _request, response, _next) => {
    const locale = response.locals.locale ?? DEFAULT_LOCALE
    if (error instanceof ValidationError) return sendStatus(response, catalog, 'REQ400', locale, { field: error.field })
    if (error.type === 'entity.parse.failed' || error.type === 'entity.too.large' || error.status === 400) {
      return sendStatus(response, catalog, 'REQ400', locale, { field: 'body' })
    }
    console.error(error)
    return sendStatus(response, catalog, 'REQ500', locale)
  })
  app.use(API_BASE, api)
  app.use('/api', (request, response) => sendStatus(response, catalog, 'REQ404', DEFAULT_LOCALE,
    { path: (request.baseUrl + request.path).slice(0, 200) }))

  if (docs) {
    app.get('/docs/errors/:code', (request, response) => {
      const { code } = request.params
      if (!Object.hasOwn(CODES, code)) return response.status(404).type('text').send('Not found')
      response.type('html').send(errorDocPage(code))
    })
    app.use('/docs', ...docs)
  }

  if (distDir) {
    app.use('/assets', express.static(`${distDir}assets`, { immutable: true, maxAge: '1y' }))
    app.use(express.static(distDir, { maxAge: 0 }))
  }
  app.use((_request, response) => response.status(404).type('text').send('Not found'))
  return app
}
