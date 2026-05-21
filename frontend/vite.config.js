import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import os from 'os'
import { fileURLToPath } from 'url'

const root = path.dirname(fileURLToPath(import.meta.url))
const cacheDir = path.join(os.tmpdir(), 'my-blog-vite-cache')

const proxy = {
  '/api': {
    target: 'http://localhost:3001',
    changeOrigin: true,
  },
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  root,
  cacheDir,
  plugins: [vue()],
  optimizeDeps: {
    include: ['vue', 'vue-router', 'marked', 'fuse.js'],
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy,
  },
  preview: {
    port: 5173,
    strictPort: true,
    proxy,
  },
})
