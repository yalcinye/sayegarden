// Kapak çizimleri. Her fonksiyon bitkiyi SVG olarak döndürür.
// Koordinatlar: toprak yüzeyi (0, 0); bitki yukarı doğru y = -290'a, yanlara x = ±185'e kadar uzanabilir.
// Saksı ve arkadaki halkalar şablonda (build.mjs) çizilir.

const f = (n) => +n.toFixed(1)
const C = {
  back: '#24562F', mid: '#2F6B3A', light: '#3B7A44', vein: '#8DBA7C',
  stem: '#5E8F55', trunk: '#8A6A4A', trunkDark: '#6E5238', page: '#1F3529',
}

// Yaprak biçimleri: tabanı (0, 0), ucu yukarıda (0, -L).
const shape = {
  lance: (L, W) => `M0 0C${f(W)} ${f(-L * .2)} ${f(W * .8)} ${f(-L * .7)} 0 ${f(-L)}C${f(-W * .8)} ${f(-L * .7)} ${f(-W)} ${f(-L * .2)} 0 0Z`,
  sword: (L, W) => `M${f(-W / 2)} 0C${f(-W * .75)} ${f(-L * .35)} ${f(-W * .6)} ${f(-L * .75)} 0 ${f(-L)}C${f(W * .6)} ${f(-L * .75)} ${f(W * .75)} ${f(-L * .35)} ${f(W / 2)} 0Z`,
  oval: 'M0 0C-9 -6 -11 -22 0 -34C11 -22 9 -6 0 0Z',
  leaflet: 'M0 0C-7 -8 -9 -24 0 -40C9 -24 7 -8 0 0Z',
  heart: 'M0 0C-6 4 -18 2 -20 -12C-22 -26 -10 -38 0 -46C10 -38 22 -26 20 -12C18 2 6 4 0 0Z',
  arrow: 'M0 0C-14 6 -34 14 -42 8C-48 -20 -30 -70 0 -110C30 -70 48 -20 42 8C34 14 14 6 0 0Z',
  paddle: 'M0 0C-16 -12 -24 -44 -22 -80C-20 -112 -10 -128 0 -132C10 -128 20 -112 22 -80C24 -44 16 -12 0 0Z',
  fiddle: 'M0 0C-11 -2 -17 -10 -17 -18C-17 -26 -11 -30 -17 -38C-25 -50 -22 -64 0 -70C22 -64 25 -50 17 -38C11 -30 17 -26 17 -18C17 -10 11 -2 0 0Z',
  spathe: 'M0 0C-12 -10 -14 -30 0 -48C14 -30 12 -10 0 0Z',
}

const at = (x, y, r, s, body) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r)})${s && s !== 1 ? ` scale(${f(s)})` : ''}">${body}</g>`
const fill = (d, c, extra = '') => `<path d="${d}" fill="${c}"${extra}/>`
const rib = (L, op = .7, c = C.vein, w = 1.6) => `<path d="M0 -2L0 ${f(-L * .9)}" stroke="${c}" stroke-opacity="${op}" stroke-width="${w}" fill="none"/>`
const line = (d, c, w, extra = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"${extra}/>`

// İkinci dereceden eğri üzerinde nokta ve doğrultu (derece).
function quad([x0, y0], [x1, y1], [x2, y2], t) {
  const u = 1 - t
  const x = u * u * x0 + 2 * u * t * x1 + t * t * x2
  const y = u * u * y0 + 2 * u * t * y1 + t * t * y2
  const dx = 2 * u * (x1 - x0) + 2 * t * (x2 - x1)
  const dy = 2 * u * (y1 - y0) + 2 * t * (y2 - y1)
  return { x, y, a: (Math.atan2(dy, dx) * 180) / Math.PI + 90 }
}
const qpath = (p0, p1, p2) => `M${p0[0]} ${p0[1]}Q${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}`
const pick = (i, list) => list[i % list.length]

// ---------------------------------------------------------------- Deve tabanı
// #leaf (yarıklı yaprak) şablonun <defs> bölümünde tanımlıdır.
function monstera() {
  const L = [
    [-10, -250, -6, 1.05, 1], [66, -220, 30, 1, 1], [-74, -208, -32, .98, 1],
    [112, -146, 54, .84, 0], [-112, -142, -56, .84, 0], [22, -176, 10, .8, 0],
  ]
  const stems = L.map(([x, y]) => line(`M0 0Q${f(x * .3)} ${f(y * .5)} ${x} ${y}`, C.stem, 3.6)).join('')
  const leaves = L.map(([x, y, r, s, back]) => at(x, y, r, s, `<use href="#leaf" fill="${back ? C.back : C.mid}"/>${line('M0-4C2-44 4-90 6-132', C.vein, 2, ` stroke-opacity="${back ? .35 : .7}"`)}`)).join('')
  return `<g transform="scale(.82)">${stems}${leaves}</g>`
}

// ---------------------------------------------------------------- Paşa kılıcı
function sansevieria() {
  const L = [
    [-30, -18, 175, 30, C.back], [28, 16, 185, 30, C.back], [-46, -28, 140, 26, C.mid], [46, 27, 150, 26, C.mid],
    [-12, -7, 250, 32, C.mid], [12, 6, 225, 31, C.light], [0, -1, 195, 30, '#2A6236'],
  ]
  return L.map(([x, r, len, w, c]) => {
    const bands = Array.from({ length: 9 }, (_, i) => {
      const k = (i + 1) / 11
      const hw = w * .55 * (1 - k * .85)
      const y = -len * k * .92
      return line(`M${f(-hw)} ${f(y)}q${f(hw / 2)} -5 ${f(hw)} 0t${f(hw)} 0`, '#16361F', 2.4, ' stroke-opacity=".4"')
    }).join('')
    return at(x, 0, r, 1, fill(shape.sword(len, w), c, ' stroke="#C9C56A" stroke-width="2"') + bands)
  }).join('')
}

// ---------------------------------------------------------------- Zamia
function zamioculcas() {
  const stems = [
    [[-6, 0], [-40, -120], [-120, -205]], [[6, 0], [60, -110], [150, -175]], [[-4, 0], [-10, -150], [-44, -268]],
    [[4, 0], [24, -150], [58, -258]], [[-8, 0], [-60, -70], [-158, -138]], [[8, 0], [60, -70], [160, -132]],
  ]
  return stems.map(([p0, p1, p2], si) => {
    let out = line(qpath(p0, p1, p2), '#5C8A45', 5.5)
    for (let t = .38, i = 0; t <= .93; t += .09, i++) {
      const q = quad(p0, p1, p2, t)
      const side = i % 2 ? 1 : -1
      out += at(q.x, q.y, q.a + side * 58, .95, fill(shape.oval, pick(si + i, [C.mid, C.light, C.back])) + line('M-3 -8C-5 -16 -4 -22 -1 -27', '#fff', 2, ' stroke-opacity=".18"'))
    }
    const end = quad(p0, p1, p2, 1)
    return out + at(end.x, end.y, end.a, 1, fill(shape.oval, C.mid))
  }).join('')
}

// ---------------------------------------------------------------- Şeflera
function schefflera() {
  const clusters = [[-118, -170, .95], [-52, -248, 1], [50, -244, 1], [122, -176, .95], [0, -195, 1.05], [-80, -112, .9], [84, -108, .9]]
  let out = line('M0 0Q-4 -70 0 -120', C.trunk, 8)
  out += clusters.map(([x, y]) => line(`M0 ${Math.max(y * .45, -110)}Q${f(x * .4)} ${f(y * .8)} ${x} ${y}`, '#6A8F4A', 3)).join('')
  out += clusters.map(([x, y, s], ci) => {
    let g = ''
    for (let i = 0; i < 8; i++) {
      const a = -150 + i * (300 / 7)
      g += at(x, y, a, s, fill(shape.leaflet, pick(ci + i, [C.mid, C.light, C.back])) + rib(40, .55))
    }
    return g
  }).join('')
  return out
}

// ---------------------------------------------------------------- Areka palmiyesi
function dypsis() {
  const fronds = [
    [[-6, 0], [-30, -210], [-80, -272], C.back], [[6, 0], [30, -210], [86, -266], C.back],
    [[-8, 0], [-40, -200], [-168, -176], C.mid], [[8, 0], [40, -200], [170, -168], C.mid],
    [[-10, 0], [-60, -120], [-180, -64], C.light], [[10, 0], [60, -120], [182, -70], C.light],
    [[0, 0], [4, -200], [8, -290], C.mid],
  ]
  return `<g transform="scale(.92)">` + fronds.map(([p0, p1, p2, c]) => {
    let out = line(qpath(p0, p1, p2), '#9AAE5A', 2.4)
    for (let t = .22; t <= .99; t += .042) {
      const q = quad(p0, p1, p2, t)
      const len = 44 * (1 - .45 * t)
      for (const side of [-1, 1]) out += at(q.x, q.y, q.a + side * 58, 1, fill(shape.lance(len, 3.4), c))
    }
    return out
  }).join('') + '</g>'
}

// ---------------------------------------------------------------- Barış çiçeği
function spathiphyllum() {
  const flowers = [[[-6, 0], [-14, -140], [-34, -248]], [[6, 0], [20, -130], [44, -230]], [[0, 0], [6, -110], [8, -196]]]
  const leaves = [
    [[-6, 0], [-50, -50], [-118, -88], 78, 22, C.back], [[6, 0], [50, -50], [120, -92], 78, 22, C.back],
    [[-4, 0], [-26, -80], [-66, -150], 92, 26, C.mid], [[4, 0], [26, -80], [70, -150], 92, 26, C.mid],
    [[-2, 0], [-6, -90], [-14, -168], 98, 27, C.light], [[2, 0], [14, -80], [30, -150], 90, 25, '#2A5F35'],
    [[-8, 0], [-60, -30], [-126, -62], 72, 21, C.mid], [[8, 0], [60, -30], [128, -66], 72, 21, C.light],
  ]
  let out = flowers.map(([p0, p1, p2]) => line(qpath(p0, p1, p2), '#6A8F4A', 2.4)).join('')
  out += leaves.map(([p0, p1, p2, L, W, c]) => {
    const q = quad(p0, p1, p2, 1)
    return line(qpath(p0, p1, p2), '#4E7A3E', 3) + at(q.x, q.y, q.a, 1, fill(shape.lance(L, W), c) + rib(L, .6))
  }).join('')
  out += flowers.map(([p0, p1, p2]) => {
    const q = quad(p0, p1, p2, 1)
    return at(q.x, q.y, q.a, 1.05, fill(shape.spathe, '#F4F1E6') + '<ellipse cx="0" cy="-17" rx="3" ry="10" fill="#E8D9A8"/>' + line('M3 -6C7 -18 7 -30 2 -40', '#D9D3C2', 1.2))
  }).join('')
  return out
}

// ---------------------------------------------------------------- Yucca
function yucca() {
  const trunks = [[-34, -130, -44, 15], [24, -200, 30, 17], [-4, -86, -4, 14]]
  let out = trunks.map(([x, h, top, w]) => {
    const rings = Array.from({ length: Math.floor(-h / 18) }, (_, i) => {
      const y = -10 - i * 18
      const cx = x + (top - x) * (y / h)
      return line(`M${f(cx - w / 2 + 1)} ${y}q${f(w / 2)} 3 ${f(w - 2)} 0`, C.trunkDark, 1.2, ' stroke-opacity=".6"')
    }).join('')
    return line(`M${x} 0L${top} ${h}`, '#9C7B57', w) + rings
  }).join('')
  out += trunks.map(([, h, top], ti) => {
    let g = ''
    for (let a = -150, i = 0; a <= 150; a += 20, i++) {
      const len = Math.abs(a) > 100 ? 66 : 84
      g += at(top, h, a, 1, fill(shape.sword(len, 10), pick(ti + i, ['#2E6640', '#3F7448', '#24562F'])) + rib(len, .35))
    }
    return g
  }).join('')
  return out
}

// ---------------------------------------------------------------- Dracaena marginata
function marginata() {
  const trunks = [[[-6, 0], [-60, -110], [-62, -196]], [[0, 0], [30, -150], [22, -256]], [[6, 0], [70, -90], [86, -160]]]
  let out = trunks.map(([p0, p1, p2]) => line(qpath(p0, p1, p2), '#8C7A66', 5)).join('')
  out += trunks.map(([p0, p1, p2], ti) => {
    const q = quad(p0, p1, p2, 1)
    let g = ''
    for (let a = -170, i = 0; a <= 170; a += 15.5, i++) {
      const len = Math.abs(a) > 110 ? 56 : 72
      g += at(q.x, q.y, a, 1, fill(shape.lance(len, 4.6), pick(ti + i, ['#2E6A3A', '#24562F', '#3B7A44']), ' stroke="#B0504A" stroke-width=".5" stroke-opacity=".8"'))
    }
    return g
  }).join('')
  return out
}

// ---------------------------------------------------------------- Dracaena compacta
function compacta() {
  let out = line('M0 0L0 -220', '#7F6A55', 14)
  const tufts = [[-50, 1], [-110, .95], [-168, .88], [-222, .78]]
  out += tufts.map(([y, s], ti) => {
    let g = ''
    for (let a = -125, i = 0; a <= 125; a += 19, i++) {
      g += at(0, y, a, s, fill(shape.lance(58, 11), pick(ti + i, ['#1E4A28', '#24562F', '#2A6236'])) + rib(58, .45) + line('M-4 -10C-6 -22 -5 -34 -2 -44', '#fff', 1.6, ' stroke-opacity=".15"'))
    }
    return g
  }).join('')
  return out
}

// ---------------------------------------------------------------- Potos sarmaşığı
function epipremnum() {
  const variegate = line('M-5 -8C-9 -18 -7 -30 1 -38', '#E3D27A', 3.4, ' stroke-opacity=".75"') + line('M6 -14C9 -20 8 -26 5 -30', '#EDE2A0', 2, ' stroke-opacity=".6"')
  const leaf = (x, y, r, s, c) => at(x, y, r, s, fill(shape.heart, c) + rib(46, .55) + variegate)
  const vines = [
    [[-36, -6], [-100, -10], [-92, 70]], [[-20, -6], [-150, -40], [-150, 40]],
    [[36, -6], [100, -10], [94, 76]], [[20, -6], [150, -40], [152, 46]],
  ]
  let out = vines.map(([p0, p1, p2]) => line(qpath(p0, p1, p2), '#6A8F4A', 2.4)).join('')
  vines.forEach(([p0, p1, p2], vi) => {
    for (let t = .15, i = 0; t <= 1; t += .17, i++) {
      const q = quad(p0, p1, p2, t)
      const side = (i % 2 ? 1 : -1) * (p2[0] < 0 ? 1 : -1)
      out += leaf(q.x, q.y, q.a + side * 75, .9, pick(vi + i, [C.mid, C.light, C.back]))
    }
  })
  const mound = [
    [-70, -30, -60, 1.1, C.back], [70, -30, 60, 1.1, C.back], [-36, -60, -30, 1.25, C.mid], [36, -62, 30, 1.25, C.mid],
    [0, -80, 0, 1.35, C.light], [-60, -95, -38, 1.05, C.mid], [60, -100, 36, 1.05, C.light], [-18, -140, -12, 1.15, C.mid], [24, -136, 16, 1.1, C.back],
  ]
  out += mound.map(([x, y]) => line(`M0 0Q${f(x * .5)} ${f(y * .4)} ${x} ${y}`, '#6A8F4A', 2.4)).join('')
  out += mound.map(([x, y, r, s, c]) => leaf(x, y, r, s, c)).join('')
  return out
}

// ---------------------------------------------------------------- Starliçe
function strelitzia() {
  const P = [
    [[-10, 0], [-30, -90], [-100, -150], .95, C.back, 1], [[10, 0], [30, -90], [104, -152], .95, C.back, 0],
    [[-4, 0], [-10, -110], [-36, -170], 1.05, C.mid, 0], [[4, 0], [14, -110], [36, -176], 1.05, '#3D6E4E', 1],
    [[-12, 0], [-60, -40], [-130, -70], .8, '#3D6E4E', 1], [[12, 0], [60, -40], [132, -76], .8, C.mid, 0],
  ]
  const split = (on) => on ? line('M-24 -56L-10 -63', C.page, 2.2) + line('M23 -92L11 -98', C.page, 2) + line('M-21 -104L-10 -108', C.page, 1.8) : line('M24 -70L11 -76', C.page, 2.2)
  return `<g transform="scale(.84)">${P.map(([p0, p1, p2]) => line(qpath(p0, p1, p2), '#5E8F55', 4.4)).join('')}${
    P.map(([p0, p1, p2, s, c, sp]) => {
      const q = quad(p0, p1, p2, 1)
      return at(q.x, q.y, q.a, s, fill(shape.paddle, c) + rib(132, .55) + split(sp))
    }).join('')}</g>`
}

// ---------------------------------------------------------------- Fil kulağı
function alocasia() {
  const P = [
    [[-6, 0], [-30, -120], [-74, -186], 1, C.back], [[6, 0], [40, -110], [96, -170], .95, C.back],
    [[0, 0], [6, -150], [14, -226], 1.05, '#1E4A2E'], [[-8, 0], [-60, -60], [-126, -100], .85, '#1E4A2E'], [[8, 0], [60, -50], [132, -88], .85, C.mid],
  ]
  const veins = ['M0 2L0 -104', 'M0 -22Q-16 -24 -38 -14', 'M0 -42Q-14 -46 -32 -40', 'M0 -62Q-12 -66 -24 -64', 'M0 -82Q-8 -86 -14 -86',
    'M0 -22Q16 -24 38 -14', 'M0 -42Q14 -46 32 -40', 'M0 -62Q12 -66 24 -64', 'M0 -82Q8 -86 14 -86', 'M0 0L-36 6', 'M0 0L36 6']
    .map((d) => line(d, '#E6EEDC', 1.8, ' stroke-opacity=".85"')).join('')
  return '<g transform="translate(0 -6) scale(.84)">' + P.map(([p0, p1, p2]) => line(qpath(p0, p1, p2), '#6F8F4E', 4)).join('') +
    P.map(([p0, p1, p2, s, c]) => {
      const q = quad(p0, p1, p2, 1)
      return at(q.x, q.y, q.a, s, fill(shape.arrow, c) + veins)
    }).join('') + '</g>'
}

// ---------------------------------------------------------------- Keman yapraklı kauçuk
function lyrata() {
  const leaves = [
    [-36, -1, -72, 1.15], [-64, 1, 70, 1.15], [-96, -1, -62, 1.15], [-126, 1, 60, 1.12], [-156, -1, -50, 1.08],
    [-186, 1, 48, 1.05], [-214, -1, -34, 1], [-240, 1, 30, .95], [-268, 0, 4, .9],
  ]
  const veins = ['M0 -2L0 -66', 'M0 -16L-12 -24', 'M0 -16L12 -24', 'M0 -34L-14 -44', 'M0 -34L14 -44', 'M0 -50L-14 -60', 'M0 -50L14 -60']
    .map((d) => line(d, C.vein, 1.4, ' stroke-opacity=".7"')).join('')
  let out = line('M0 0Q-8 -140 2 -272', C.trunk, 7)
  out += leaves.map(([y, , r, s], i) => {
    const x = -8 * Math.sin(Math.PI * (-y / 272)) * .6
    return at(x, y, r, s, fill(shape.fiddle, pick(i, ['#2C5E34', C.mid, '#24562F'])) + veins)
  }).join('')
  return out
}

// ---------------------------------------------------------------- Pachira
function pachira() {
  const strands = [0, 2.1, 4.2].map((ph, i) => {
    let d = ''
    for (let y = 0; y >= -132; y -= 4) d += `${d ? 'L' : 'M'}${f(7 * Math.sin(-y / 14 + ph))} ${y}`
    return line(d, ['#8F7353', '#7A5F43', '#A08462'][i], 8)
  }).join('')
  const tips = [[-130, -166], [-92, -228], [-28, -268], [40, -262], [104, -222], [138, -160], [-58, -176], [62, -184]]
  let out = strands
  out += tips.map(([x, y]) => line(`M0 -128Q${f(x * .4)} ${f(-128 + (y + 128) * .9)} ${x} ${y}`, '#6A8F4A', 2.4)).join('')
  out += tips.map(([x, y], ti) => {
    const a = (Math.atan2(y + 128, x) * 180) / Math.PI + 90
    return [-64, -32, 0, 32, 64].map((o, i) => at(x, y, a + o, i === 2 ? 1.25 : 1.1, fill(shape.leaflet, pick(ti + i, [C.mid, C.light, C.back])) + rib(40, .55))).join('')
  }).join('')
  return out
}

export const art = {
  'monstera deliciosa': monstera,
  'dracaena trifasciata': sansevieria,
  'zamioculcas zamiifolia': zamioculcas,
  'schefflera arboricola': schefflera,
  'dypsis lutescens': dypsis,
  'spathiphyllum wallisii': spathiphyllum,
  'yucca elephantipes': yucca,
  'dracaena marginata': marginata,
  "dracaena fragrans 'compacta'": compacta,
  'epipremnum aureum': epipremnum,
  'strelitzia nicolai': strelitzia,
  alocasia,
  'ficus lyrata': lyrata,
  'pachira aquatica': pachira,
}
