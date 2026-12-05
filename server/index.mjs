import express from 'express'
import { fileURLToPath } from 'node:url'

const app = express()
const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const port = Number(process.env.PORT ?? 8080)

app.disable('x-powered-by')
app.use((_request, response, next) => {
  response.set('X-Content-Type-Options', 'nosniff')
  response.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  next()
})
app.get('/healthz', (_request, response) => response.json({ status: 'ok' }))
app.use('/assets', express.static(`${dist}assets`, { immutable: true, maxAge: '1y' }))
app.use(express.static(dist, { maxAge: 0 }))
app.use((_request, response) => response.status(404).type('text').send('Not found'))

const server = app.listen(port, '0.0.0.0', () => console.log(`JalSetu listening on port ${port}`))
process.once('SIGTERM', () => server.close())
