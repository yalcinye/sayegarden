// Android'in 3B görüntüleyicisi için hazır model parçalarını üretir → modeller/3b (sıkıştırılmış .glb.gz ve liste.json)
// Ne zaman çalıştırılır: yeni bitki eklenince ya da src/lib/plant3d.js içindeki modeller değişince.
// Kullanım: node araclar/3b-parcalari.mjs urunler.json   (urunler.json: Supabase products listesi; slug, name, latin, size yeter)
// Çizimler tarayıcı ister; bilgisayardaki Edge görünmeden açılıp kapanır.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import zlib from 'node:zlib'
import { spawn } from 'node:child_process'
import { createServer } from 'vite'

const OUT = path.resolve('modeller/3b')
fs.mkdirSync(OUT, { recursive: true })
const products = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).map(({ id, slug, name, latin, size }) => ({ id, slug, name, latin, size, categories: [] }))
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
let done
const finished = new Promise((ok, no) => { done = { ok, no } })
const page = `<!doctype html><script type="module">import R from "/@react-refresh"; R.injectIntoGlobalHook(window); window.$RefreshReg$ = () => {}; window.$RefreshSig$ = () => (t) => t; window.__vite_plugin_react_preamble_installed__ = true</script><script type="module">
try {
  const [P, D, B] = await Promise.all([import('/src/lib/plant3d.js'), import('/src/data/products.js'), import('/src/data/bamboo.js')])
  const { files, list } = await P.exportParts(${JSON.stringify(products)}, D.potColors, D.stands, D.stones, B.stalks.map((s) => B.bambooProduct(s.n)), B.vaseStones)
  for (const [n, b] of Object.entries(files)) await fetch('/__3b/' + n + '.glb', { method: 'POST', body: b })
  await fetch('/__3b/liste.json', { method: 'POST', body: JSON.stringify(list) })
  await fetch('/__3b/bitti', { method: 'POST' })
} catch (e) { await fetch('/__3b/hata', { method: 'POST', body: String(e.stack || e) }) }
</script>`
let n = 0, size = 0
const server = await createServer({
  logLevel: 'error', server: { port: 5188 },
  plugins: [{ name: '3b', configureServer(s) {
    s.middlewares.use('/__3b', (q, r) => {
      if (q.method !== 'POST') { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(page); return }
      const b = []
      q.on('data', (d) => b.push(d)).on('end', () => {
        const name = path.basename(q.url), raw = Buffer.concat(b), gz = name.endsWith('.glb'), body = gz ? zlib.gzipSync(raw, { level: 9 }) : raw
        if (name === 'hata') done.no(new Error(raw.toString()))
        else if (name === 'bitti') done.ok()
        else { if (!n) fs.readdirSync(OUT).filter((f) => f.endsWith('.glb.gz')).forEach((f) => fs.unlinkSync(path.join(OUT, f))); fs.writeFileSync(path.join(OUT, gz ? `${name}.gz` : name), body); n++; size += body.length }
        r.end('ok')
      })
    })
  } }],
})
await server.listen()
const edge = spawn(EDGE, ['--headless=new', '--no-first-run', `--user-data-dir=${path.join(os.tmpdir(), 'saye-3b')}`, 'http://localhost:5188/__3b'])
const limit = setTimeout(() => done.no(new Error('Süre doldu')), 150000)
try { await finished; console.log(`${n} dosya, ${(size / 1048576).toFixed(1)} MB`) } catch (e) { console.error(e.message); process.exitCode = 1 }
clearTimeout(limit)
edge.kill()
await server.close()
process.exit()
