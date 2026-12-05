import { CODES } from './codes.mjs'

const interpolate = (template, params) => template == null ? null
  : template.replace(/\{(\w+)\}/g, (match, key) => key in params ? String(params[key]) : match)

/** Builds the standard status envelope with text localized from the message catalog. */
export async function statusMessage(catalog, code, locale, params = {}) {
  const { status, http } = CODES[code]
  let message = null
  try {
    message = await catalog.get(code, locale)
  } catch (error) {
    console.error('Message lookup failed', error)
  }
  return {
    status,
    code,
    text: interpolate(message?.text, params),
    description: interpolate(message?.description, params),
    userAction: interpolate(message?.userAction, params),
    recoveryURL: http >= 400 ? `/docs/errors/${code}` : null,
  }
}

export async function sendStatus(response, catalog, code, locale, params) {
  const body = await statusMessage(catalog, code, locale, params)
  if (response.headersSent) return
  response.status(CODES[code].http).json(body)
}

function pageLink(basePath, query, offset, limit) {
  const params = new URLSearchParams({ offset: String(offset), limit: String(limit) })
  for (const [key, value] of Object.entries(query)) {
    if (key !== 'offset' && key !== 'limit') params.set(key, value)
  }
  return `${basePath}?${params}`
}

/** Collection response shape: { data, metadata } with offset/limit links. */
export function paginated(items, { offset, limit, basePath, query }) {
  const totalCount = items.length
  return {
    data: items.slice(offset, offset + limit),
    metadata: {
      offset,
      limit,
      totalCount,
      links: {
        self: pageLink(basePath, query, offset, limit),
        next: offset + limit < totalCount ? pageLink(basePath, query, offset + limit, limit) : null,
        prev: offset > 0 ? pageLink(basePath, query, Math.max(0, offset - limit), limit) : null,
      },
    },
  }
}
