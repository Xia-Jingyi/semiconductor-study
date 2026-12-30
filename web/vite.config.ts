import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const contentDir = new URL('../content/', import.meta.url)
const contentFile = /^(ch(?:0[1-9]|1[01])|glossary|meta)\.json$/
const readContent = (name: string) => readFileSync(new URL(name, contentDir), 'utf8').replace(/^\uFEFF/, '')

function courseContent(): Plugin {
  return {
    name: 'course-content',
    configureServer(server) {
      server.watcher.add(fileURLToPath(contentDir))
      const base = server.config.base
      server.middlewares.use((req, res, next) => {
        const path = (req.url || '').split('?')[0]
        const prefix = base + 'data/'
        if (!path.startsWith(prefix)) return next()
        const name = path.slice(prefix.length)
        let body: string | undefined
        if (contentFile.test(name)) {
          try { body = readContent(name) } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== 'ENOENT') return next(error)
          }
        }
        res.statusCode = body === undefined ? 404 : 200
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.setHeader('Cache-Control', 'no-store')
        res.end(body ?? 'null')
      })
    },
    generateBundle() {
      for (const name of readdirSync(contentDir).filter(name => contentFile.test(name))) {
        this.emitFile({ type: 'asset', fileName: 'data/' + name, source: JSON.stringify(JSON.parse(readContent(name))) })
      }
    },
  }
}

export default defineConfig({
  base: process.env.SITE_BASE || './',
  plugins: [
    courseContent(),
    VitePWA({
      injectRegister: false,
      registerType: 'prompt',
      includeAssets: ['wafer.svg'],
      manifest: {
        id: './',
        name: '硅芯片制造 · 半导体工艺学习平台',
        short_name: '硅工艺课',
        lang: 'zh-CN',
        start_url: './',
        scope: './',
        display: 'standalone',
        theme_color: '#0f766e',
        background_color: '#f6f7f9',
        icons: [
          { src: 'wafer.svg', sizes: 'any', type: 'image/svg+xml' },
          { src: 'wafer-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'wafer-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        // VitePWA already adds its generated manifest and icons.
        globPatterns: ['index.html', 'assets/*.{css,js,woff2}', 'data/*.json', 'photos/*.jpg'],
        // The textbook never uses these specialty alphabets. Keep them available on demand.
        globIgnores: ['**/TEM_of_silicon_nanowire_*.jpg', 'assets/KaTeX_{Fraktur,SansSerif,Script,Typewriter}-*.woff2'],
        runtimeCaching: [{
          urlPattern: ({ url, sameOrigin }) => sameOrigin && /\/photos\/TEM_of_silicon_nanowire_.*\.jpg$/.test(url.pathname),
          handler: 'CacheFirst',
          options: { cacheName: 'course-full-resolution-photos', expiration: { maxEntries: 5, maxAgeSeconds: 30 * 86400 } },
        }],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/\/photos\//, /^\/api\//],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
      },
    }),
  ],
})
