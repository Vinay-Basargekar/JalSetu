import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // `npm run dev` serves the frontend; API calls go to `npm start` on port 8080.
  server: { proxy: { '/api': 'http://localhost:8080' } },
})
