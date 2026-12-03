import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Single-page app: Vite's dev server and `vite preview` fall back to index.html,
// so client-side routes such as /admin/users work on refresh.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
})
