import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['test/**/*.test.{mjs,ts}'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      // Unit-testable logic: the API and the frontend's supply/report modules.
      // server/index.mjs and the seed script are wiring, covered by the Newman integration run.
      include: ['server/**/*.mjs', 'src/supply.ts', 'src/reportsApi.ts'],
      exclude: ['server/index.mjs', 'server/scripts/**'],
      reporter: ['text', 'html'],
      thresholds: { lines: 85, functions: 85, branches: 85, statements: 85 },
    },
  },
})
