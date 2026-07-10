import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Static build — fully client-side, ready to deploy to any static host
// (Vercel / Netlify / *.my.id hosting).
export default defineConfig({
  plugins: [react()],
  base: './',
})
