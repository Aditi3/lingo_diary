import { defineConfig } from 'vitest/config'

// Separate from vite.config.ts: the tests need neither the Cloudflare nor the PWA plugin.
export default defineConfig({
  define: { __APP_COMMIT__: JSON.stringify('test-commit') },
})
