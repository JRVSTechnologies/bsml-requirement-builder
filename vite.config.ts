import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' keeps the build portable (GitHub Pages sub-path, S3, any static host)
export default defineConfig({
  plugins: [react()],
  base: './',
})
