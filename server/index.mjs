import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import swaggerUi from 'swagger-ui-express'
import { parse } from 'yaml'
import { createApp } from './app.mjs'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const port = Number(process.env.PORT ?? 8080)
const swaggerDocument = parse(await readFile(new URL('../swagger.yaml', import.meta.url), 'utf8'))

let store
if (process.env.JALSETU_STORE === 'memory' || process.argv.includes('--memory')) {
  const { createMemoryStore } = await import('./store/memory.mjs')
  store = createMemoryStore()
  console.warn('Using the in-memory store. Reports are lost when the server stops.')
} else {
  const { createFirestoreStore } = await import('./store/firestore.mjs')
  store = createFirestoreStore()
}

const app = createApp({
  store,
  distDir: dist,
  docs: [swaggerUi.serve, swaggerUi.setup(swaggerDocument)],
  // Cloud Run sets K_SERVICE and sits one proxy hop in front of the container.
  trustProxy: Boolean(process.env.K_SERVICE),
})

const server = app.listen(port, '0.0.0.0', () => console.log(`JalSetu listening on port ${port}`))
process.once('SIGTERM', () => server.close())
