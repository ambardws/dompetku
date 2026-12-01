// https://nuxt.com/docs/api/configuration/nuxt-config
import { fileURLToPath } from 'node:url'
import { URL } from 'node:url'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',

  devtools: { enabled: true },

  srcDir: 'app/',

  alias: {
    '~modules': fileURLToPath(new URL('./src/modules', import.meta.url)),
    '~shared': fileURLToPath(new URL('./src/shared', import.meta.url)),
  },

  // Self-hosted fonts for instant offline PWA rendering
  css: [
    '@fontsource/plus-jakarta-sans/400.css',
    '@fontsource/plus-jakarta-sans/500.css',
    '@fontsource/plus-jakarta-sans/600.css',
    '@fontsource/plus-jakarta-sans/700.css',
    '@fontsource/jetbrains-mono/500.css',
    '@fontsource/jetbrains-mono/600.css',
  ],

  // SSR configuration
  ssr: true,

  // Nitro configuration for Netlify + Windows ESM dev compatibility
  // Inline @supabase/supabase-js so Nitro dev on Windows does not emit bare C:\ imports
  // for its extensionless internal lib/* files.
  nitro: {
    preset: 'netlify',
    serveStatic: true,
    externals: {
      inline: ['@supabase/supabase-js']
    }
  },

  // Modules
  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxtjs/supabase',
    '@vite-pwa/nuxt'
  ],

  // TailwindCSS configuration (explicit root path since srcDir is 'app/')
  tailwindcss: {
    cssPath: fileURLToPath(new URL('./assets/css/tailwind.css', import.meta.url)),
    configPath: 'tailwind.config.ts'
  },

  // Supabase configuration (auth redirects handled by app.vue + auth.global.ts)
  supabase: {
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_KEY,
    redirect: false
  },

  // Runtime config for client-side environment variables
  runtimeConfig: {
    public: {
      supabaseUrl: process.env.SUPABASE_URL || 'https://elytjqsagnibkobkyhl.supabase.co',
      supabaseAnonKey: process.env.SUPABASE_KEY || '',
      supabaseKey: process.env.SUPABASE_KEY || ''
    },
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN
  },

  // TypeScript configuration
  typescript: {
    strict: true,
    typeCheck: false
  },

  // App configuration
  app: {
    head: {
      title: 'Dompetku',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Kelola arus kas, anggaran, dan tagihan harian dengan tenang.' },
        { name: 'theme-color', content: '#0C5742' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: 'Dompetku — Personal Finance Manager' },
        { property: 'og:description', content: 'Kelola arus kas, anggaran, dan tagihan harian dengan tenang.' },
        { property: 'og:image', content: '/icon-512.png' }
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/favicon.png' },
        { rel: 'manifest', href: '/manifest.webmanifest' }
      ]
    }
  },

  // PWA configuration
  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Dompetku - Personal Finance Manager',
      short_name: 'Dompetku',
      description: 'Kelola arus kas, anggaran, dan tagihan harian dengan tenang',
      theme_color: '#0C5742',
      background_color: '#ffffff',
      display: 'standalone',
      orientation: 'portrait',
      scope: '/',
      start_url: '/',
      icons: [
        {
          src: '/icon-192.png',
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any'
        },
        {
          src: '/icon-192.png',
          sizes: '192x192',
          type: 'image/png',
          purpose: 'maskable'
        },
        {
          src: '/icon-512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any'
        },
        {
          src: '/icon-512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable'
        }
      ]
    },
    workbox: {
      navigateFallback: '/',
      globPatterns: ['**/*.{js,css,html,png,svg,ico,woff2}'],
      runtimeCaching: [
        {
          urlPattern: /^https:\/\/.*\.supabase\.co\/.*/i,
          handler: 'NetworkFirst',
          options: {
            cacheName: 'supabase-cache',
            expiration: {
              maxEntries: 10,
              maxAgeSeconds: 60 * 60 * 24
            },
            cacheableResponse: {
              statuses: [0, 200]
            }
          }
        }
      ]
    },
    devOptions: {
      enabled: true,
      type: 'module'
    }
  },

  // Build configuration
  // Transpile @phosphor-icons/vue so Vite/Nitro tree-shakes and bundles only the
  // icons used by DIcon.vue instead of loading 1,500+ barrel files on Lambda SSR (EMFILE).
  build: {
    transpile: ['@phosphor-icons/vue']
  },

  // Vite configuration
  vite: {
    server: {
      allowedHosts: ['dompetkuassistant.netlify.app']
    }
  }
})
