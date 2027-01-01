import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'

// Telefonun 3B görüntüleyicisi (Google Scene Viewer) modeli internetten ister.
// /3b/<ürün>.<saksı>.<stand>.<taş>.glb adresi buraya gelir: hazır parçalar (modeller/3b) seçime göre tek dosyada birleşir.
// Parçaları yenilemek için: araclar/3b-parcalari.mjs
const DIR = path.join(process.cwd(), 'modeller', '3b')
let list = null
const readList = () => (list ??= JSON.parse(fs.readFileSync(path.join(DIR, 'liste.json'), 'utf8')))

// Seçimin parçaları: [dosya, yükseklik (cm), boy oranı]
export function partsOf(name, L = readList()) {
  const m = /^([a-z0-9-]+)\.([a-z-]+|0)\.([a-z-]+|0)\.([a-z-]+|0)\.glb$/.exec(name || '')
  if (!m) return null
  const [, slug, pot, stand, stone] = m
  if (Object.hasOwn(L.bambu, slug)) return L.bambu[slug][`${stand}.${stone}`] || null
  if (!Object.hasOwn(L.bitki, slug)) return null
  const size = L.bitki[slug], y = stand === '0' ? 0 : L.stand
  if (!L.saksi.includes(pot) || (stand !== '0' && !L.standlar.includes(stand)) || (stone !== '0' && !L.taslar.includes(stone))) return null
  return [
    [`bitki-${slug}`, y, 1], [`saksi-${size}-${pot}`, y, 1],
    stand !== '0' && [`stand-${size}-${stand}`, 0, 1], stone !== '0' && [`tas-${size}-${stone}`, y, 1],
  ].filter(Boolean)
}

const pad4 = (n) => (4 - (n % 4)) % 4
function readGlb(buf) {
  const jl = buf.readUInt32LE(12)
  const json = JSON.parse(buf.toString('utf8', 20, 20 + jl))
  const at = 20 + jl
  return { json, bin: buf.subarray(at + 8, at + 8 + buf.readUInt32LE(at)) }
}

// GLB dosyalarını tek GLB yapar; sıra numaraları kaydırılır, veri aynen kopyalanır.
export function joinGlb(items) {
  const out = { asset: { version: '2.0', generator: 'Saye Plant' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ name: 'Saye Plant', scale: [0.01, 0.01, 0.01], children: [] }], meshes: [], materials: [], accessors: [], bufferViews: [], textures: [], images: [], samplers: [] }
  const bins = [], ext = new Set()
  let size = 0
  for (const { buf, y, sy } of items) {
    const { json: j, bin } = readGlb(buf)
    const o = Object.fromEntries(['nodes', 'meshes', 'materials', 'accessors', 'bufferViews', 'textures', 'images', 'samplers'].map((k) => [k, out[k].length]))
    const tex = (t) => t && { ...t, index: t.index + o.textures }
    j.extensionsUsed?.forEach((e) => ext.add(e))
    for (const v of j.bufferViews || []) out.bufferViews.push({ ...v, buffer: 0, byteOffset: (v.byteOffset || 0) + size })
    for (const a of j.accessors || []) out.accessors.push({ ...a, bufferView: a.bufferView + o.bufferViews })
    for (const s of j.samplers || []) out.samplers.push(s)
    for (const i of j.images || []) out.images.push({ ...i, bufferView: i.bufferView + o.bufferViews })
    for (const t of j.textures || []) out.textures.push({ ...t, source: t.source + o.images, ...(t.sampler === undefined ? {} : { sampler: t.sampler + o.samplers }) })
    for (const m of j.materials || []) {
      const p = m.pbrMetallicRoughness
      out.materials.push({ ...m, ...(p && { pbrMetallicRoughness: { ...p, ...(p.baseColorTexture && { baseColorTexture: tex(p.baseColorTexture) }) } }) })
    }
    for (const m of j.meshes || []) out.meshes.push({ ...m, primitives: m.primitives.map((p) => ({ ...p, attributes: Object.fromEntries(Object.entries(p.attributes).map(([k, v]) => [k, v + o.accessors])), ...(p.indices === undefined ? {} : { indices: p.indices + o.accessors }), ...(p.material === undefined ? {} : { material: p.material + o.materials }) })) })
    const shift = o.nodes + 1
    out.nodes.push({ translation: [0, y, 0], scale: [1, sy, 1], children: j.scenes[j.scene || 0].nodes.map((n) => n + shift) })
    out.nodes[0].children.push(o.nodes)
    for (const n of j.nodes) out.nodes.push({ ...n, ...(n.mesh === undefined ? {} : { mesh: n.mesh + o.meshes }), ...(n.children && { children: n.children.map((c) => c + shift) }) })
    bins.push(bin, Buffer.alloc(pad4(bin.length)))
    size += bin.length + pad4(bin.length)
  }
  out.buffers = [{ byteLength: size }]
  if (ext.size) out.extensionsUsed = [...ext]
  for (const k of ['textures', 'images', 'samplers']) if (!out[k].length) delete out[k]
  const text = Buffer.from(JSON.stringify(out)), json = Buffer.concat([text, Buffer.alloc(pad4(text.length), 0x20)])
  const head = Buffer.alloc(20), mid = Buffer.alloc(8)
  head.write('glTF', 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + json.length + size, 8); head.writeUInt32LE(json.length, 12); head.write('JSON', 16)
  mid.writeUInt32LE(size, 0); mid.write('BIN\0', 4)
  return Buffer.concat([head, json, mid, ...bins])
}

export const build = (name) => {
  const parts = partsOf(name)
  return parts && joinGlb(parts.map(([f, y, sy]) => ({ buf: zlib.gunzipSync(fs.readFileSync(path.join(DIR, `${f}.glb.gz`))), y, sy })))
}

export default function handler(req, res) {
  let glb = null
  try { glb = build(String(req.query.ad || '')) } catch (e) { console.error('3B model birleştirilemedi:', e.message) }
  res.setHeader('Access-Control-Allow-Origin', '*')
  if (!glb) { res.setHeader('Cache-Control', 'no-store'); res.status(404).end(); return }
  res.setHeader('Content-Type', 'model/gltf-binary')
  res.setHeader('Content-Length', glb.length)
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=31536000')
  res.status(200)
  if (req.method === 'HEAD') res.end(); else res.end(glb)
}
