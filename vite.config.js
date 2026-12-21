import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { toPlants } from './src/lib/plants.js'

// Google site haritası: public/sitemap.xml'deki sabit sayfalara, yayındaki ürünlerin ve bakım rehberlerinin
// adresleri her yayında eklenir. Ürünlere ulaşılamazsa sabit sayfalar kalır, yayın durmaz.
function sitemap() {
  let config
  return {
    name: 'saye-sitemap', apply: 'build',
    configResolved(c) { config = c },
    async closeBundle() {
      const env = { ...process.env, ...loadEnv(config.mode, config.root, 'VITE_') }
      const url = env.VITE_SUPABASE_URL, key = env.VITE_SUPABASE_PUBLISHABLE_KEY
      if (!url || !key) return
      try {
        const res = await fetch(`${url}/rest/v1/products?select=slug,name,latin&active=eq.true&order=sort,id`, { headers: { apikey: key }, signal: AbortSignal.timeout(15000) })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const products = await res.json()
        const urls = [...products.map((p) => `/bitkiler/${p.slug}`), ...toPlants(products).map((p) => `/bakim/${p.slug}`)]
        const file = path.resolve(config.root, config.build.outDir, 'sitemap.xml')
        const lines = urls.map((u) => `  <url><loc>https://sayegarden.vercel.app${encodeURI(u)}</loc></url>\n`).join('')
        fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('</urlset>', `${lines}</urlset>`))
        config.logger.info(`Site haritası: ${urls.length} ürün ve bakım sayfası eklendi`)
      } catch (e) {
        config.logger.warn(`Site haritasına ürünler eklenemedi: ${e.message}`)
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), sitemap()],
  // "assets" yerine "static": /assets altı tarayıcıda 1 yıl saklanıyordu. Yayın anında alınan
  // hatalı bir yanıt da saklanınca ziyaretçi siteyi boş görüyordu.
  build: { assetsDir: 'static' },
})
