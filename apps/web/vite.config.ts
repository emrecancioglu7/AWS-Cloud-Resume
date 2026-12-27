/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { articleAddresses, buildArticleHead, buildHead, buildListHead, buildProjectHead, buildServiceHead, listAddresses, projectAddresses, serviceAddresses } from './src/seo/site.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      // Dev only: fill index.html's <!--app-head--> marker so `npm run dev` has a real title/meta.
      // Production builds leave the marker for scripts/prerender.mjs, which writes per-language heads.
      name: 'dev-seo-head',
      apply: 'serve',
      transformIndexHtml: (html, ctx) => {
        const path = ctx.originalUrl?.split(/[?#]/)[0] ?? '/'
        if (articleAddresses.includes(path)) return html.replace('<!--app-head-->', buildArticleHead(path))
        if (listAddresses.includes(path)) return html.replace('<!--app-head-->', buildListHead(path))
        if (projectAddresses.includes(path)) return html.replace('<!--app-head-->', buildProjectHead(path))
        return html.replace('<!--app-head-->', serviceAddresses.includes(path) ? buildServiceHead(path) : buildHead(path.startsWith('/tr') ? 'tr' : 'en'))
      },
    },
  ],
  // amazon-cognito-identity-js (via its crypto-js dependency) references Node's `global`
  // object, which doesn't exist in browsers — map it to `globalThis` so the browser bundle
  // doesn't crash with "ReferenceError: global is not defined" on the /admin routes.
  define: {
    global: 'globalThis',
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
})
