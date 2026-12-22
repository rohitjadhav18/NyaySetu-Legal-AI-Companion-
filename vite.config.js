import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import jsconfigPaths from 'vite-jsconfig-paths' // <-- Import the plugin

// https://vitejs.dev/config/
export default defineConfig({
  server: { proxy: { '/api': { target: 'http://localhost:5000', changeOrigin: true } } },
  preview: { proxy: { '/api': { target: 'http://localhost:5000', changeOrigin: true } } },
  plugins: [react(), jsconfigPaths()], // <-- Add it to the plugins array
})