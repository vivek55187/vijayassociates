import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig(({ command, mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), 'VITE_'), ...process.env }

  // Production safety check: a live build must never call a "localhost" API
  // (on the live site, localhost means the visitor's own computer).
  if (command === 'build' && mode === 'production') {
    const apiUrl = (env.VITE_API_BASE_URL ?? '').trim()
    if (/localhost|127\.0\.0\.1|\[::1\]/i.test(apiUrl)) {
      throw new Error(
        `VITE_API_BASE_URL is "${apiUrl}". A production build cannot use localhost — set it to the HTTPS address of the PHP backend.`,
      )
    }
    if (apiUrl && !apiUrl.startsWith('https://')) {
      throw new Error(`VITE_API_BASE_URL must use https:// in production (got "${apiUrl}").`)
    }
    if (!apiUrl) {
      console.warn(
        '\n[vijay-associates] VITE_API_BASE_URL is not set: the live enquiry form will fall back to the visitor\'s email app, ' +
          'and "Our Work" will show its empty state. Set it in Vercel once the PHP backend is deployed.\n',
      )
    }
  }

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: { port: 5173, strictPort: true },
    build: {
      target: 'es2022',
      cssCodeSplit: true,
      sourcemap: false,
      rolldownOptions: {
        output: {
          // Long-lived vendor chunks: libraries change far less often than the site.
          codeSplitting: {
            groups: [
              { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|scheduler|cookie|set-cookie-parser)[\\/]/, priority: 30 },
              { name: 'motion', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/, priority: 20 },
              { name: 'gsap', test: /node_modules[\\/](gsap|@gsap|lenis)[\\/]/, priority: 20 },
            ],
          },
        },
      },
    },
  }
})
