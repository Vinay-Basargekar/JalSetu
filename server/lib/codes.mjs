// Standard status codes from CLAUDE.md. The `use` text documents each code on /docs/errors/<code>.
export const CODES = {
  REQ200: { http: 200, status: 'Success', use: 'Request completed (PUT, PATCH).' },
  REQ201: { http: 201, status: 'Success', use: 'Resource created (POST only).' },
  REQ202: { http: 202, status: 'Informational', use: 'Job initiated.' },
  REQ204: { http: 200, status: 'Success', use: 'Resource deleted (DELETE).' },
  REQ207: { http: 207, status: 'Informational', use: 'Bulk operation partially successful.' },
  REQ400: { http: 400, status: 'Critical', use: 'Invalid request or payload. Check every query parameter, header and body field against the documented allowlist.' },
  REQ401: { http: 401, status: 'Critical', use: 'Authentication required.' },
  REQ403: { http: 403, status: 'Critical', use: 'Insufficient permissions. JalSetu also returns this code when a client exceeds the report rate limit.' },
  REQ404: { http: 404, status: 'Critical', use: 'Resource not found.' },
  REQ408: { http: 408, status: 'Critical', use: 'Request timeout.' },
  REQ500: { http: 500, status: 'Critical', use: 'Internal server error.' },
}
