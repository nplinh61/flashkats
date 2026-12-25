import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['mascot/*.png'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,ico,woff2,webmanifest}'],
        // The eSpeak engine is big, so it is kept after the first use instead of loading with the app.
        runtimeCaching: [{ urlPattern: /espeak-ng.*\.wasm$/, handler: 'CacheFirst', options: { cacheName: 'espeak', expiration: { maxEntries: 2 } } }],
      },
      manifest: {
        name: 'Flashkats',
        short_name: 'Flashkats',
        description: 'Flashcard cùng mèo Cami',
        theme_color: '#F4923F',
        background_color: '#FBF8F4',
        display: 'standalone',
        start_url: './', scope: './',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
})
