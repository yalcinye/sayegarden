import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { buildPlant, studioEnv, renderSprite } from './plant3d.js'

// Ürün sayfasındaki canlı 3B sahne. Tek bir tuval vardır; galeri, tam ekran ve "Odanızda görün" aynı tuvali paylaşır.
// Bitki bir kez kurulur; saksı, stand ve taş değişince yalnızca o parça değişir. Yalnızca gerektiğinde çizim yapılır.

// Dar açı: bitki dönerken öndeki yaprak büyüyüp arkadaki küçülmez, boyu sabit görünür. (Aynı değer RoomView.jsx → TAN)
export const FOV = 20
const CLEAR = new Set(['glass', 'water'])
const NO_SHADOW = new Set(['soil', 'notch', ...CLEAR])
const ease = (t) => 1 - (1 - t) ** 3
// Gündüz: sol üstteki pencereden güneş. Akşam: sağ öndeki lambadan sıcak ışık; ortam kararır.
const DAY = { dir: new THREE.Vector3(-0.5, 1.35, 0.6).normalize(), sun: new THREE.Color('#FFFAF2'), power: 2.3, env: 1, fill: 0, shade: 0.13 }
const EVENING = { dir: new THREE.Vector3(0.72, 1.05, 0.7).normalize(), sun: new THREE.Color('#FFCF9E'), power: 2.5, env: 0.36, fill: 0.4, shade: 0.34 }
const mix = THREE.MathUtils.lerp

// Stüdyo ışığı hazır dosyadan gelir (public/static/3b/isik-1.png); telefonda hesaplanması saniyeler sürüyordu.
// Dosyanın üst yarısı renk, alt yarısı parlaklık üssüdür. Dosya studioEnv() sonucundan üretildi; okunamazsa ışık yerinde hesaplanır.
const light = typeof window === 'undefined' ? null : new Promise((ok, no) => {
  const i = new Image()
  i.onload = () => ok(i)
  i.onerror = no
  i.src = '/static/3b/isik-1.png'
}).then((img) => {
  const W = img.naturalWidth, H = img.naturalHeight / 2
  const c = document.createElement('canvas')
  c.width = W; c.height = H * 2
  const g = c.getContext('2d', { willReadFrequently: true })
  g.drawImage(img, 0, 0)
  const px = g.getImageData(0, 0, W, H * 2).data, out = new Uint16Array(W * H * 4), one = THREE.DataUtils.toHalfFloat(1)
  for (let i = 0; i < W * H; i++) {
    const s = 2 ** (px[(i + W * H) * 4] - 128) / 255
    for (let k = 0; k < 3; k++) out[i * 4 + k] = THREE.DataUtils.toHalfFloat(px[i * 4 + k] * s)
    out[i * 4 + 3] = one
  }
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat, THREE.HalfFloatType, THREE.CubeUVReflectionMapping)
  t.magFilter = t.minFilter = THREE.LinearFilter
  t.needsUpdate = true
  return t
})
light?.catch(() => {})

// Saksının altındaki yumuşak temas gölgesi
function contactTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  gr.addColorStop(0, 'rgba(40,28,16,.62)'); gr.addColorStop(0.42, 'rgba(40,28,16,.46)'); gr.addColorStop(0.7, 'rgba(40,28,16,.12)'); gr.addColorStop(1, 'rgba(40,28,16,0)')
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

class Stage {
  constructor() {
    const canvas = document.createElement('canvas')
    canvas.style.cssText = 'display:block;width:100%;height:100%;outline:none;cursor:grab'
    this.canvas = canvas
    const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
    r.outputColorSpace = THREE.SRGBColorSpace
    r.toneMapping = THREE.NeutralToneMapping
    r.toneMappingExposure = 1.04
    r.shadowMap.enabled = true
    r.shadowMap.type = THREE.PCFShadowMap
    r.shadowMap.autoUpdate = false
    r.debug.checkShaderErrors = false // denetim, her programda ekranı kilitleyip bekletiyordu
    this.renderer = r
    // Dururken tam netlik; hareket ederken cihaz zorlanırsa yalnızca o sırada azalır.
    this.full = Math.min(window.devicePixelRatio || 1, 2)
    const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3
    this.fast = weak ? Math.min(this.full, 1.5) : this.full
    this.ratio = this.full
    r.setPixelRatio(this.ratio)

    const scene = new THREE.Scene()
    scene.environmentIntensity = 1
    this.lit = light.catch(() => studioEnv(r)).then((t) => { scene.environment = t; this.ready = true })
    this.scene = scene
    // Pencereden gelen güneş: sol üstten, hafif sıcak
    const sun = new THREE.DirectionalLight('#FFFAF2', 2.3)
    sun.castShadow = true
    sun.shadow.mapSize.setScalar(2048) // gölge yalnızca seçim değişince çizilir, telefonu yormaz
    sun.shadow.bias = -0.0006
    sun.shadow.normalBias = 0.006
    sun.shadow.radius = 12
    scene.add(sun, sun.target)
    this.sun = sun
    // Akşam odanın sıcak yansıması (gündüz kapalı; baştan sahnede durur ki geçişte gölgelendirici yeniden derlenmesin)
    this.fill = new THREE.HemisphereLight('#FFD9B0', '#7A5A40', 0)
    scene.add(this.fill)
    this.evening = 0
    this.half = 1
    this.midY = 0.5
    const floor = new THREE.Mesh(new THREE.CircleGeometry(6, 48).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#3A2A18', opacity: 0.13 }))
    floor.receiveShadow = true
    const contact = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: contactTexture(), transparent: true, depthWrite: false, toneMapped: false }))
    contact.position.y = 0.0015
    contact.renderOrder = 1
    this.contact = contact
    this.floor = floor
    scene.add(floor, contact)

    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 30)
    const c = new OrbitControls(this.camera, canvas)
    c.enablePan = false
    c.enableZoom = false // bitkinin boyu ekranda hep aynı kalır; çevrilir ama büyüyüp küçülmez
    c.enableDamping = true
    c.dampingFactor = 0.09
    c.rotateSpeed = 0.75
    c.minPolarAngle = 0.3
    c.maxPolarAngle = 1.56
    c.addEventListener('start', () => { this.tween = null; this.spinning = false; canvas.style.cursor = 'grabbing'; this.onGrab?.() })
    c.addEventListener('end', () => { canvas.style.cursor = 'grab' })
    c.addEventListener('change', () => this.wake())
    this.controls = c

    this.ro = new ResizeObserver(() => this.resize())
    // Ekranda görünmüyorsa çizim durur, görününce kaldığı yerden sürer.
    this.seen = true
    this.io = new IntersectionObserver((l) => { this.seen = l[l.length - 1].isIntersecting; if (this.seen) this.wake() })
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault())
    canvas.addEventListener('webglcontextrestored', () => { r.shadowMap.needsUpdate = true; this.wake() })
    this.frames = []
    this.loop = this.loop.bind(this)
  }

  attach(host, { free = false, onFrame, onGrab, onResize } = {}) {
    if (this.host && this.host !== host) { this.ro.unobserve(this.host); this.io.unobserve(this.host) }
    this.seen = true
    this.host = host
    this.free = free
    this.onFrame = onFrame
    this.onGrab = onGrab
    this.onResize = onResize
    host.appendChild(this.canvas)
    this.canvas.style.touchAction = free ? 'none' : 'pan-y'
    this.ro.observe(host)
    this.io.observe(host)
    this.resize()
  }

  detach(host) {
    if (this.host !== host) return
    this.ro.unobserve(host)
    this.io.unobserve(host)
    clearTimeout(this.rest)
    this.canvas.remove()
    this.host = this.onFrame = this.onGrab = this.onResize = null
    this.spinning = false
    cancelAnimationFrame(this.raf)
    this.raf = 0
  }

  resize() {
    if (!this.host) return
    const w = this.host.clientWidth, h = this.host.clientHeight
    if (!w || !h) return
    if (w !== this.w || h !== this.h) {
      this.w = w; this.h = h
      this.renderer.setSize(w, h, false)
      this.camera.aspect = w / h
      this.camera.updateProjectionMatrix()
      this.onResize?.()
    }
    this.draw()
  }

  // Ürünü ve seçimi sahneye koyar; ölçü bilgilerini döndürür.
  show(product, potColor, opts) {
    const key = `${product.id}|${product.size}|${potColor}|${opts.stand}|${opts.stone}`
    if (key === this.key) return this.root.userData
    const same = this.productId === product.id
    const before = this.root?.userData.liftCm ?? 0
    if (this.root) this.scene.remove(this.root)
    const root = buildPlant(product, potColor, opts)
    root.traverse((o) => { if (o.isMesh) { o.castShadow = !NO_SHADOW.has(o.name); o.receiveShadow = !CLEAR.has(o.name) } })
    this.scene.add(root)
    this.root = root
    this.key = key
    this.productId = product.id
    const u = root.userData
    // Stand eklenince bitki yumuşakça yükselir
    const pot = root.getObjectByName('pot-group'), stand = root.getObjectByName('stand-group')
    this.lift = same && this.placed && before !== u.liftCm ? { t0: performance.now(), from: before, to: u.liftCm, pot, stand } : null
    this.contact.scale.setScalar((u.potRadiusCm / 100) * (u.liftCm ? 3.1 : 2.9))
    this.contact.material.opacity = u.liftCm ? 0.6 : 0.95
    const R = u.fit.R, H = u.box.max[1]
    const s = this.sun, half = Math.hypot(R, H / 2) * 1.08
    this.half = half; this.midY = H / 2
    Object.assign(s.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 0.5, far: half * 2 + 4 })
    s.shadow.camera.updateProjectionMatrix()
    this.light()
    this.controls.minDistance = Math.max(0.35, H * 0.35)
    this.controls.maxDistance = 12
    if (!same) this.compile().then(() => this.wake())
    this.wake()
    return u
  }

  // Işığı, gündüz (0) ile akşam (1) arasındaki duruma göre kurar
  light() {
    const k = this.evening, s = this.sun
    s.color.lerpColors(DAY.sun, EVENING.sun, k)
    s.intensity = mix(DAY.power, EVENING.power, k)
    s.target.position.set(0, this.midY, 0)
    s.position.lerpVectors(DAY.dir, EVENING.dir, k).normalize().multiplyScalar(this.half + 2).add(s.target.position)
    s.target.updateMatrixWorld()
    this.scene.environmentIntensity = mix(DAY.env, EVENING.env, k)
    this.fill.intensity = mix(DAY.fill, EVENING.fill, k)
    this.floor.material.opacity = mix(DAY.shade, EVENING.shade, k)
    this.renderer.shadowMap.needsUpdate = true
  }
  mood(evening, instant = false) {
    const to = evening ? 1 : 0
    if (instant) { this.dusk = null; this.evening = to; this.light() } else if (to !== this.evening || this.dusk) this.dusk = { from: this.evening, to, t0: performance.now() }
    this.wake()
  }

  // İlk kare takılmadan gelsin diye ekran kartı programlarını önden derler (tarayıcıyı bekletmeden).
  compile() {
    if (this.compiledFor !== this.productId) {
      const id = this.compiledFor = this.productId
      this.compiled = this.lit.then(() => this.renderer.compileAsync(this.scene, this.camera)).catch(() => {}).then(() => { this.okFor = id })
    }
    return this.compiled
  }
  async warm() {
    await this.compile()
    this.draw()
  }
  // Sayfa boştayken, daha ekranda değilken: küçük bir kare çizilir; dokular ve gölge de hazır olur.
  async prewarm(product, potColor, opts) {
    if (this.host) return
    this.show(product, potColor, opts)
    await this.compile()
    if (this.host) return
    if (!this.w) this.renderer.setSize(64, 64, false)
    this.renderer.render(this.scene, this.camera)
  }

  // Kamerayı bir açıya götürür: { az, polar, r, target }
  look({ az, polar, r, target }, instant = false) {
    const to = { s: new THREE.Spherical(r, polar, az), t: new THREE.Vector3(...target) }
    const c = this.controls
    if (instant || !this.placed) {
      this.placed = true
      this.tween = null
      c.target.copy(to.t)
      this.camera.position.setFromSpherical(to.s).add(to.t)
      c.update()
      this.wake()
      return
    }
    const from = { s: new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(c.target)), t: c.target.clone() }
    let d = (to.s.theta - from.s.theta) % (Math.PI * 2)
    if (d > Math.PI) d -= Math.PI * 2
    if (d < -Math.PI) d += Math.PI * 2
    this.tween = { from, to, d, t0: performance.now() }
    this.wake()
  }

  spin(on) {
    this.spinning = on
    this.spinFrom = performance.now() + 1800
    this.turned = 0
    if (on) this.wake()
  }

  wake() { if (!this.raf && this.host) { this.last = performance.now(); this.raf = requestAnimationFrame(this.loop) } }

  loop(now) {
    this.raf = 0
    if (!this.host) return
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000))
    this.last = now
    let busy = false
    if (this.tween) {
      const { from, to, d, t0 } = this.tween
      const k = ease(Math.min(1, Math.max(0, now - t0) / 650))
      const s = new THREE.Spherical(from.s.radius + (to.s.radius - from.s.radius) * k, from.s.phi + (to.s.phi - from.s.phi) * k, from.s.theta + d * k)
      this.controls.target.lerpVectors(from.t, to.t, k)
      this.camera.position.setFromSpherical(s).add(this.controls.target)
      if (k >= 1) this.tween = null
      busy = true
    } else if (this.spinning && now > this.spinFrom) {
      // Bir tam tur yavaşça döner, başladığı açıda durur: telefon ısınmaz, pil yorulmaz.
      const left = Math.PI * 2 - this.turned
      const v = Math.min(left, Math.min(1, (now - this.spinFrom) / 900, 0.06 + left * 1.6) * 0.3 * dt)
      this.turned += v
      if (left < 0.002) this.spinning = false
      this.camera.position.sub(this.controls.target).applyAxisAngle(this.camera.up, v).add(this.controls.target)
    }
    if (this.lift) {
      const L = this.lift, k = ease(Math.min(1, Math.max(0, now - L.t0) / 420))
      L.pot.position.y = L.from + (L.to - L.from) * k
      if (L.stand) L.stand.scale.y = Math.max(0.02, k)
      this.renderer.shadowMap.needsUpdate = true
      if (k >= 1) this.lift = null
      busy = true
    }
    const dusk = this.dusk
    if (dusk) {
      const x = Math.min(1, Math.max(0, now - dusk.t0) / 1000)
      this.evening = mix(dusk.from, dusk.to, x * x * (3 - 2 * x))
      this.light()
      if (x >= 1) this.dusk = null
      busy = true
    }
    if (this.spinning) busy = true
    this.controls.update() // 'change' olayı gerekiyorsa yeni kare ister
    if (this.seen) {
      this.sharp(false)
      this.draw()
      // Cihaz zorlanıyorsa çözünürlüğü bir kademe düşür: akıcılık önce gelir
      if (!dusk && dt > 0 && dt < 0.05) this.frames.push(dt); else if (dt >= 0.05) this.frames.push(0.05)
      if (dusk) this.frames.length = 0 // ışık geçişi kısa sürer, çözünürlüğü etkilemesin
      if (this.frames.length >= 24) {
        const mid = this.frames.sort((a, b) => a - b)[12]
        this.frames.length = 0
        if (mid > 0.024 && this.fast > 1.1) this.fast = Math.max(1.1, this.fast * 0.8)
      }
      clearTimeout(this.rest)
      this.rest = setTimeout(() => { if (!this.raf && this.host) { this.sharp(true); this.draw() } }, 160)
    } else busy = false
    if (busy) this.wake()
  }

  // Dururken tam çözünürlük, hareket ederken cihazın rahat çizdiği çözünürlük
  sharp(on) {
    const to = on ? this.full : this.fast
    if (to === this.ratio || !this.w) return
    this.ratio = to
    this.renderer.setPixelRatio(to)
    this.renderer.setSize(this.w, this.h, false)
  }

  draw() {
    if (!this.root || !this.w || !this.ready || this.okFor !== this.productId) return // programlar hazır olmadan çizmek ekranı kilitler
    this.renderer.render(this.scene, this.camera)
    this.onFrame?.(this)
  }

  // Fotoğraf modu, boy karşılaştırma ve köşedeki küçük resim: aynı motorla, şeffaf zeminde bir kez çizilir.
  async sprite(product, potColor, azimuth, px, opts) {
    await this.lit
    const scene = this.scene, kept = this.root, on = [this.floor.visible, this.contact.visible]
    const root = buildPlant(product, potColor, opts)
    root.rotation.y = THREE.MathUtils.degToRad(azimuth)
    root.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = !CLEAR.has(o.name) } })
    const evening = this.evening
    if (kept) scene.remove(kept)
    scene.add(root)
    this.floor.visible = this.contact.visible = false
    this.evening = 0
    this.light()
    const out = renderSprite(this.renderer, scene, root, px)
    scene.remove(root)
    if (kept) scene.add(kept)
    ;[this.floor.visible, this.contact.visible] = on
    this.evening = evening
    this.light()
    this.renderer.setPixelRatio(this.ratio)
    this.renderer.setSize(this.w || 64, this.h || 64, false)
    this.draw()
    return out
  }

  // Paylaşma resmi: ürünü önden, istenen boyutta bir kez çizer; ekrandaki görünüm aynı anda eski hâline döner.
  async snapshot(product, potColor, opts, evening, w, h, viewOf, take) {
    await this.lit
    const info = this.show(product, potColor, opts)
    if (this.lift) { this.lift.pot.position.y = this.lift.to; if (this.lift.stand) this.lift.stand.scale.y = 1; this.lift = null }
    const r = this.renderer, cam = this.camera, pos = cam.position.clone(), rot = cam.quaternion.clone(), aspect = cam.aspect
    this.dusk = null
    this.evening = evening ? 1 : 0
    this.light()
    const v = viewOf(info)
    cam.aspect = w / h
    cam.updateProjectionMatrix()
    cam.position.setFromSpherical(new THREE.Spherical(v.r, v.polar, v.az)).add(new THREE.Vector3(...v.target))
    cam.lookAt(...v.target)
    r.setPixelRatio(1)
    r.setSize(w, h, false)
    r.render(this.scene, cam)
    take(this.canvas)
    cam.position.copy(pos); cam.quaternion.copy(rot); cam.aspect = aspect
    cam.updateProjectionMatrix()
    r.setPixelRatio(this.ratio)
    r.setSize(this.w || 64, this.h || 64, false)
    this.draw()
  }

  // Dünya noktası (m) → tuvaldeki piksel
  project(p) {
    const v = new THREE.Vector3(...p).project(this.camera)
    return [((v.x + 1) / 2) * this.w, ((1 - v.y) / 2) * this.h]
  }

  faces(p, n) { return new THREE.Vector3(...n).dot(this.camera.position.clone().sub(new THREE.Vector3(...p))) > 0 }
}

let stage = null
export const getStage = () => (stage ??= new Stage())
