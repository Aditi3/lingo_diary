import { execSync } from 'node:child_process'

import { cloudflare } from '@cloudflare/vite-plugin'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

function commit(): string {
  try {
    return process.env.GITHUB_SHA ?? execSync('git rev-parse HEAD').toString().trim()
  } catch {
    return 'unknown'
  }
}

export default defineConfig({
  define: { __APP_COMMIT__: JSON.stringify(commit()) },
  plugins: [
    react(),
    cloudflare(),
    VitePWA({
      // Never reload while someone is typing: the app asks first (see UpdatePrompt.tsx).
      registerType: 'prompt',
      // UpdatePrompt.tsx registers the service worker, so no extra script is needed.
      injectRegister: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png}'],
        // The service worker must never answer API requests with the app shell.
        navigateFallbackDenylist: [/^\/api\//],
      },
      manifest: {
        name: 'Lingo Diary',
        short_name: 'Lingo Diary',
        description: 'Grow a language through daily practice',
        lang: 'en',
        display: 'standalone',
        theme_color: '#1f5f5b',
        background_color: '#1f5f5b',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
