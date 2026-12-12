import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// base './' keeps the build portable (GitHub Pages sub-path, S3, any static host).
// `npm run build:single` inlines everything into one index.html, for sandboxed
// previews where separate module files are blocked by CORS.
export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  base: './',
  build: mode === 'single' ? { outDir: 'dist-single' } : {},
}))
