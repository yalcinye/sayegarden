// Saye Plant bakım kartlıklarını üretir.
//   node bakim-kartlari/build.mjs          → kartlar/<slug>.html (+ kartlar/index.html)
//   node bakim-kartlari/build.mjs --pdf    → ayrıca pdf/<slug>.pdf (Microsoft Edge ile)
//   node bakim-kartlari/build.mjs --pdf zamia   → yalnızca adı verilen kartlık
// Bakım metinleri src/data/careGuides.js'ten gelir; kartlığa özel bilgiler bitkiler.js'te, kapaklar cizimler.js'te.

import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, statSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { tmpdir } from 'node:os'
import { careGuides } from '../src/data/careGuides.js'
import { plants } from './bitkiler.js'
import { art } from './cizimler.js'

const ROOT = dirname(fileURLToPath(import.meta.url))
const OUT = join(ROOT, 'kartlar')
const PDF = join(ROOT, 'pdf')
const SITE = 'sayegarden.vercel.app'
const WHATSAPP = '+90 539 989 29 29'
const css = readFileSync(join(ROOT, 'kart.css'), 'utf8')

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const lowerTr = (s) => s.toLocaleLowerCase('tr-TR')
const sentences = (s) => s.match(/[^.!?]+[.!?]+/g)?.map((x) => x.trim()) || [s]

const SPOTS = ['a', 'b', 'c', 'd']
const SPOT = {
  a: { label: 'Güneşli pencere önü', short: 'Güneşli pencere', step: 'Evin en aydınlık, pencereye yakın köşesi en iyisidir' },
  b: { label: 'Aydınlık oda', short: 'Aydınlık oda', step: 'Doğrudan öğle güneşi almayan, gün boyu aydınlık bir köşe en iyisidir' },
  c: { label: 'Loş köşe', short: 'Loş köşe', step: 'Pencereden biraz uzak, yumuşak ışıklı bir köşe en iyisidir' },
  d: { label: 'Yalnız lamba', short: 'Lamba ışığı', step: 'Lamba ışığıyla aydınlanan bir köşede de yaşar' },
}

// Bakım maddelerine sıklık etiketi.
function careLabel(t) {
  const s = lowerTr(t)
  if (/haftada bir çevir|haftada bir/.test(s) && !/iki haftada/.test(s)) return 'Haftada'
  if (/iki haftada/.test(s)) return '2 haftada'
  if (/iki ayda/.test(s)) return '2 ayda'
  if (/ayda bir|ara sıra/.test(s)) return 'Ayda bir'
  if (/iki yılda|yılda/.test(s)) return '1–2 yılda'
  if (/ilkbahar/.test(s)) return 'İlkbahar'
  return 'İpucu'
}

// ---------------------------------------------------------------- Ortak çizimler
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <mask id="slits" maskUnits="userSpaceOnUse" x="-90" y="-140" width="180" height="170">
      <rect x="-90" y="-140" width="180" height="170" fill="#fff" />
      <path d="M-5 -26L-88 -32L-88 -26Z M-5 -48L-88 -56L-88 -50Z M-5 -70L-88 -80L-88 -74Z M-5 -92L-88 -106L-88 -100Z M9 -32L92 -41L92 -35Z M9 -56L92 -65L92 -59Z M9 -80L92 -92L92 -86Z M9 -102L92 -118L92 -112Z" fill="#000" />
      <ellipse cx="-16" cy="-64" rx="3.5" ry="7" fill="#000" />
      <ellipse cx="17" cy="-74" rx="3.5" ry="7" fill="#000" />
    </mask>
    <mask id="slits-few" maskUnits="userSpaceOnUse" x="-90" y="-140" width="180" height="170">
      <rect x="-90" y="-140" width="180" height="170" fill="#fff" />
      <path d="M-5 -26L-88 -32L-88 -26Z M-5 -48L-88 -56L-88 -50Z M9 -32L92 -41L92 -35Z M9 -56L92 -65L92 -59Z" fill="#000" />
    </mask>
    <path id="leaf-shape" d="M0-6C-14 4-50 0-58-40C-66-82-40-120 6-136C40-116 64-84 58-42C52-2 16 4 0-6Z" />
    <g id="leaf"><path d="M0-6C-14 4-50 0-58-40C-66-82-40-120 6-136C40-116 64-84 58-42C52-2 16 4 0-6Z" mask="url(#slits)" /></g>
    <g id="clover">
      <path d="M0 0C-9 18-12 40 3 60" stroke="currentColor" stroke-width="2.8" fill="none" stroke-linecap="round" />
      <g id="petal"><path d="M0-2C-3-8-16-12-16-22C-16-29-11-32-7-32C-3-32 0-30 0-26C0-30 3-32 7-32C11-32 16-29 16-22C16-12 3-8 0-2Z" style="fill:var(--petal, currentColor)" /><path d="M0-6V-21M-1-9C-4-14-6-18-8-25M1-9C4-14 6-18 8-25" style="stroke:var(--vein, #BE9C67)" stroke-width="1.3" fill="none" stroke-linecap="round" /></g>
      <use href="#petal" transform="rotate(18)" /><use href="#petal" transform="rotate(108)" /><use href="#petal" transform="rotate(198)" /><use href="#petal" transform="rotate(288)" />
    </g>
  </defs>
</svg>`

const LOGO = `<svg viewBox="0 0 150 70" style="width:34mm;color:#FBF8F2" aria-label="Saye Plant">
  <g transform="translate(24 32) scale(.62)"><use href="#clover" style="color:#FBF8F2" /></g>
  <text x="50" y="35" font-family="Cormorant Garamond, Georgia, serif" font-weight="700" font-size="21" letter-spacing="1.3" fill="#FBF8F2">SAYE</text>
  <text x="42" y="55" font-family="Cormorant Garamond, Georgia, serif" font-weight="700" font-size="21" letter-spacing="1.3" fill="#FBF8F2">PLANT</text>
</svg>`

// Saye saksısı: basamaklı silindir, kil rengi, üstü pomza taşı.
const POT = `<ellipse cx="0" cy="86" rx="70" ry="5" fill="#000" opacity=".25" />
  <path d="M-50 40L-48 84H48L50 40Z" fill="#C2683F" /><path d="M18 40H50L48 84H17Z" fill="#A3532F" />
  <path d="M-58 -4L-56 40H56L58 -4Z" fill="#C2683F" /><path d="M20 -4H58L56 40H19Z" fill="#A3532F" />
  <ellipse cx="0" cy="-4" rx="58" ry="8" fill="#D37E55" />
  <ellipse cx="0" cy="-3" rx="51" ry="5.6" fill="#E6DDCF" />
  <g fill="#CFC4B2"><ellipse cx="-30" cy="-3" rx="5" ry="2.4" /><ellipse cx="-14" cy="-1.5" rx="4.5" ry="2.2" /><ellipse cx="16" cy="-2" rx="5" ry="2.4" /><ellipse cx="33" cy="-3.5" rx="4" ry="2" /></g>`

// Sarkan bitkilerin dalları saksının önünden geçer: önce saksı, sonra bitki.
const FRONT_OF_POT = new Set(['epipremnum aureum'])

const ICON = {
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="#2F6B3A" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>',
  drop: '<svg viewBox="0 0 24 24" fill="none" stroke="#2F6B3A" stroke-width="1.5" stroke-linejoin="round"><path d="M12 3c3.6 4.4 6 7.7 6 10.7A6 6 0 0 1 6 13.7C6 10.7 8.4 7.4 12 3Z"/><path d="M9.2 14.4a2.9 2.9 0 0 0 2.6 2.7" stroke-linecap="round"/></svg>',
  temp: '<svg viewBox="0 0 24 24" fill="none" stroke="#2F6B3A" stroke-width="1.5" stroke-linecap="round"><path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0Z"/><path d="M12 9v7"/></svg>',
  sprout: (c = '#2F6B3A') => `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round"><path d="M12 21V9"/><path d="M12 13c-4 0-6.5-2.5-6.5-6.5 4 0 6.5 2.5 6.5 6.5Z"/><path d="M12 10c0-3.6 2.2-6 6-6 0 3.6-2.2 6-6 6Z"/></svg>`,
  spotA: (on) => `<svg viewBox="0 0 28 28" fill="none" stroke="${on ? '#2F6B3A' : '#B08D57'}" stroke-width="${on ? 1.5 : 1.3}" stroke-linecap="round"><rect x="5" y="6" width="18" height="18" rx="1"/><path d="M14 6v18M5 15h18"/><circle cx="20" cy="6" r="3.2" fill="#F2C66D" stroke="none"/></svg>`,
  spotB: (on) => `<svg viewBox="0 0 28 28" fill="none" stroke="${on ? '#2F6B3A' : '#5B7263'}" stroke-width="${on ? 1.5 : 1.3}" stroke-linecap="round"><rect x="5" y="6" width="18" height="18" rx="1"/><path d="M14 6v18M5 15h18"/><path d="M3 26h22"/></svg>`,
  spotC: (on) => `<svg viewBox="0 0 28 28" fill="none" stroke="${on ? '#2F6B3A' : '#5B7263'}" stroke-width="${on ? 1.5 : 1.3}" stroke-linecap="round"><path d="M4 24h20M4 24V6M4 6l10 4v14"/></svg>`,
  spotD: (on) => `<svg viewBox="0 0 28 28" fill="none" stroke="${on ? '#2F6B3A' : '#5B7263'}" stroke-width="${on ? 1.5 : 1.3}" stroke-linecap="round"><path d="M9 4h10l3 8H6l3-8ZM14 12v11M9 24h10"/></svg>`,
  hand: '<svg viewBox="0 0 36 36" fill="none" stroke="#B08D57" stroke-width="1.3" stroke-linecap="round"><path d="M13 20V9.5a1.8 1.8 0 0 1 3.6 0V18M16.6 17V7.5a1.8 1.8 0 0 1 3.6 0V17M20.2 17V9a1.8 1.8 0 0 1 3.6 0v8.5M23.8 17.5V12a1.8 1.8 0 0 1 3.6 0v9c0 5-3 8-8 8h-1c-3 0-5-1.6-6.6-4L8 20.5a1.8 1.8 0 0 1 3-2l2 2.5"/><ellipse cx="18" cy="33" rx="10" ry="1.6" fill="#B08D57" fill-opacity=".35" stroke="none"/></svg>',
  whatsapp: '<svg viewBox="0 0 24 24" fill="#CDB083"><path d="M12 2.2A9.8 9.8 0 0 0 3.6 17l-1.3 4.8 4.9-1.3A9.8 9.8 0 1 0 12 2.2Zm0 17.9c-1.5 0-3-.4-4.2-1.2l-.3-.2-2.9.8.8-2.8-.2-.3A8.1 8.1 0 1 1 12 20.1Zm4.5-6c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="#CDB083" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z"/></svg>',
}

// Kendi kendini sulayan saksının kesiti.
const POT_SECTION = `<svg viewBox="0 0 120 150" aria-label="Saksı kesiti: alttaki hazne suyu fitille köklere taşır">
  <path d="M14 44h92l-6 96H20Z" fill="#C2683F" />
  <path d="M20 48h80l-4 60H24Z" fill="#5A3C2A" />
  <path d="M20 48h80l-.6 8H20.6Z" fill="#3F2A1D" />
  <path d="M24 112h72l-3 24H27Z" fill="#BFE0EA" />
  <path d="M24.4 118h71.2l-2.5 18H26.9Z" fill="#8EC5D8" />
  <path d="M23 110h74" stroke="#EFE6D6" stroke-width="2.2" />
  <path d="M60 110v20" stroke="#F1E4CC" stroke-width="3" stroke-linecap="round" />
  <g stroke="#F1E4CC" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".85"><path d="M60 60c-2 14-10 22-18 40M60 62c3 14 12 24 20 38M60 64v40M50 80c-6 6-10 10-14 22M70 82c6 6 10 12 12 20" /></g>
  <g fill="#5FA3BF"><path d="M60 98l-3 5h6Z"/><path d="M60 88l-3 5h6Z" opacity=".6"/></g>
  <path d="M100 74h12v12h-8" stroke="#A3532F" stroke-width="5" fill="none" stroke-linejoin="round" />
  <path d="M104 86v32" stroke="#A3532F" stroke-width="3" />
  <path d="M60 48C58 34 54 22 44 12" stroke="#4E7A3E" stroke-width="2.4" fill="none" stroke-linecap="round" />
  <path d="M60 48c4-12 12-22 24-28" stroke="#4E7A3E" stroke-width="2.4" fill="none" stroke-linecap="round" />
  <path d="M44 12C38 4 36 -4 40 -10C46 -6 48 4 44 12Z" fill="#2F6B3A" transform="translate(-4 4) scale(1.1)" />
  <path d="M84 20C92 14 100 14 104 18C98 24 90 24 84 20Z" fill="#2F6B3A" transform="translate(-2 -2) scale(1.05)" />
  <g font-family="DM Sans, sans-serif" font-size="6.4" font-weight="600" fill="#1F3529" letter-spacing=".4"><text x="2" y="148">HAZNE</text></g>
</svg>`

// Deve tabanında 2. sayfadaki yaprak gelişimi çizimi.
function monsteraFigure() {
  const arrow = '<svg class="arrow" viewBox="0 0 32 8" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><path d="M1 4h28M25 1l4 3-4 3"/></svg>'
  const vein = '<path d="M0-4C2-44 4-90 6-132" stroke="#8DBA7C" stroke-width="3" fill="none" stroke-opacity=".8"/>'
  return `<div class="grow" aria-label="Yaprağın gelişimi: genç yaprak düz, olgun yaprak yarıklı ve delikli">
        <figure><svg viewBox="-70 -142 140 150" style="width:9mm"><g fill="#4E7A3E"><use href="#leaf-shape"/></g>${vein}</svg><figcaption><b>Genç</b>düz, kalp biçimli</figcaption></figure>
        ${arrow}
        <figure><svg viewBox="-70 -142 140 150" style="width:12mm"><path d="M0-6C-14 4-50 0-58-40C-66-82-40-120 6-136C40-116 64-84 58-42C52-2 16 4 0-6Z" fill="#3B7340" mask="url(#slits-few)"/>${vein}</svg><figcaption><b>Gelişen</b>ilk yarıklar</figcaption></figure>
        ${arrow}
        <figure><svg viewBox="-70 -142 140 150" style="width:15mm"><g fill="#2F6B3A"><use href="#leaf"/></g>${vein}</svg><figcaption><b>Olgun</b>yarıklar ve delikler</figcaption></figure>
      </div>`
}

// ---------------------------------------------------------------- Sayfa parçaları
function lightMeter(spots, best) {
  const idx = spots.split('').map((s) => SPOTS.indexOf(s))
  const lo = Math.min(...idx), hi = Math.max(...idx), b = SPOTS.indexOf(best)
  const icons = [ICON.spotA, ICON.spotB, ICON.spotC, ICON.spotD]
  const names = ['Güneşli<br/>pencere önü', 'Aydınlık<br/>oda', 'Loş<br/>köşe', 'Yalnız<br/>lamba']
  const ticks = SPOTS.map((s, i) => `<div${i === b ? ' class="on"' : ''}>${icons[i](idx.includes(i))}${names[i]}</div>`).join('')
  return `<div class="meter" style="margin-top:9mm">
        <div class="range" style="left:${lo * 25 + 2}%;width:${(hi - lo + 1) * 25 - 4}%"></div>
        <div class="pin" style="left:${b * 25 + 12.5}%">En iyi yerim</div>
        <div class="bar"></div>
        <div class="ticks">${ticks}</div>
      </div>`
}

function shadowTip(spots, best) {
  if (/[cd]/.test(spots)) return 'Öğle saatinde elinizi bitkinin üstünde tutun. Silik de olsa bir gölge düşüyorsa bana yeter; gölge belirginleştikçe daha hızlı ve dolgun büyürüm.'
  if (best === 'a') return 'Öğle saatinde elinizi bitkinin üstünde tutun. Belirgin, keskin kenarlı bir gölge düşüyorsa ışık tam kıvamında; gölge silikse beni pencereye yaklaştırın.'
  return 'Öğle saatinde elinizi bitkinin üstünde tutun. Yumuşak kenarlı ama belirgin bir gölge düşüyorsa ışık tam kıvamında; gölge hiç belli olmuyorsa yer fazla loştur.'
}

function waterSteps(g) {
  const first = sentences(g.water)[0].replace(/sulayın\.$/, 'hazneyi doldurun.')
  const soft = /kireç|filtrel|dinlenmiş/i.test(g.water + JSON.stringify(g.problems))
  return [
    `<li><b>Toprağı yoklayın.</b> ${esc(first)} Parmağınızı ya da tahta bir çubuğu toprağa batırarak anlayabilirsiniz.</li>`,
    `<li><b>Ağızdan doldurun.</b> ${soft ? 'Dinlenmiş ya da filtrelenmiş suyu' : 'Oda sıcaklığındaki suyu'} hazne ağzından yavaşça dökün. Fitil suyu doğrudan köklere taşır.</li>`,
    g.dry
      ? '<li><b>Kuruluğu severim.</b> Hazne boşaldıktan sonra toprak iyice kuruyana kadar bekleyin. Emin değilseniz birkaç gün daha bekleyin.</li>'
      : '<li><b>Sürekli dolu tutmayın.</b> Kökler arada kurumak ister. Hazne boşalınca birkaç gün bekleyip öyle doldurun.</li>',
    '<li><b>Kışın daha seyrek.</b> Büyüme yavaşlar, hazne daha uzun dayanır.</li>',
  ].join('\n          ')
}

function folio(n, name, right) {
  const num = `<b>${String(n).padStart(2, '0')}</b>`
  return right ? `<div class="folio"><span>Saye Plant</span><span>${num}</span></div>` : `<div class="folio"><span>${num}</span><span>${esc(name)}</span></div>`
}

// ---------------------------------------------------------------- Kartlık
function card(key) {
  const g = careGuides[key]
  const p = plants[key]
  if (!g || !p) throw new Error(`Eksik bilgi: ${key}`)
  const latin = key === 'alocasia' ? 'Alocasia' : key.replace(/^\w/, (c) => c.toUpperCase()).replace("'compacta'", "‘Compacta’")
  const [lightLead, ...lightRest] = sentences(g.light)
  const plant = art[key]()
  const artSvg = FRONT_OF_POT.has(key) ? POT + plant : plant + POT
  const names = [...new Set([...g.names, p.name])]

  const tasks = [
    [`${g.weeks} haftada`, `Hazneye bakın; toprak kuruysa doldurun. Kışın bu süre uzayabilir.`],
    ['Mart–Eylül', 'Ayda bir, sıvı bitki besinini ambalajındaki dozun yarısıyla suya karıştırın. Kışın besin vermeyin.'],
    ...g.care.map((c) => [careLabel(c), c]),
  ]

  const page2Middle = p.figure === 'monstera' ? monsteraFigure() : `<div class="idcard">
        <div><span>Anavatanı</span>${esc(p.origin)}</div>
        <div><span>Ailesi</span>${esc(p.family)}</div>
        <div><span>Büyüme</span>${esc(p.speed)}</div>
      </div>`

  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Bakım Kartı · ${esc(p.name)} · Saye Plant</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
<!-- Bu dosya bakim-kartlari/build.mjs ile üretilir; elle düzenlemeyin. -->
<style>
${css}
</style>
</head>
<body>
${DEFS}
<main class="sheet">

  <div class="label">Ön kapak</div>
  <div class="row"><div class="spread single">
    <section class="page dark cover">
      <div class="frame"></div>
      <div class="logo">${LOGO}</div>
      <svg class="art" viewBox="-200 -300 400 390" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <circle cx="0" cy="-120" r="128" fill="none" stroke="#CDB083" stroke-opacity=".3" stroke-width="1" />
        <circle cx="0" cy="-120" r="142" fill="none" stroke="#CDB083" stroke-opacity=".12" stroke-width="1" />
        ${artSvg}
      </svg>
      <div class="title">
        <div class="eyebrow">Bakım Kartı</div>
        <h1>${esc(p.name)}</h1>
        <div class="latin">${esc(latin)}</div>
        <div class="tag">${SPOT[p.best].short} <i></i> Hazne: ${g.weeks} haftada bir <i></i> ${esc(p.level)}</div>
      </div>
    </section>
  </div></div>

  <div class="label">Sayfa 2 – 3</div>
  <div class="row"><div class="spread">
    <section class="page">
      <div class="eyebrow">Tanışalım</div>
      <h2>Merhaba, ben <em>${esc(lowerTr(p.name))}</em>.</h2>
      <p class="lead">${esc(p.lead)}</p>
      <div class="rule"></div>
      <p>${esc(g.about)}</p>
      <div class="names">${names.map((n) => `<span>${esc(n)}</span>`).join('')}</div>
      ${page2Middle}
      <div class="facts">
        <div class="fact">${ICON.sun}<div><small>Işık</small><strong>${esc(p.lightShort)}</strong></div></div>
        <div class="fact">${ICON.drop}<div><small>Su haznesi</small><strong>${g.weeks} haftada bir</strong></div></div>
        <div class="fact">${ICON.temp}<div><small>Sıcaklık</small><strong>${esc(g.temp)}</strong></div></div>
        <div class="fact">${ICON.sprout()}<div><small>Boy</small><strong>${esc(p.height)}</strong></div></div>
      </div>
      ${folio(2, p.name)}
    </section>

    <section class="page mint">
      <div class="eyebrow">Kutudan çıkınca</div>
      <h2>İlk iki <em>hafta</em></h2>
      <ol class="steps">
        <li><div><b>Nazikçe çıkarın</b><p>Kutuyu dik tutun, şeridi çekip kapağı açın. Saksıyı yapraklarından değil, gövdesinden tutarak alın.</p></div></li>
        <li><div><b>Doğru yeri seçin</b><p>${SPOT[p.best].step}. Ayrıntılar sonraki sayfada.</p></div></li>
        <li><div><b>Hazneyi doldurun</b><p>Haznenin ağzından oda sıcaklığında su dökün. İlk dolumu, bitkiniz geldiği gün yapın.</p></div></li>
        <li><div><b>Yerini değiştirmeyin</b><p>Yeni evine alışması için en az iki hafta aynı yerde kalsın. Bu sürede saksı değiştirmeyin.</p></div></li>
      </ol>
      <div class="note">
        ${ICON.sprout('#CDB083')}
        <p>${esc(p.firstDays || 'İlk günlerde bir iki yaprağın sararması ya da biraz yorgun görünmesi olağandır. Yolculuktan sonra alışıyor; sabırlı olun.')}</p>
      </div>
      ${folio(3, p.name, true)}
    </section>
  </div></div>

  <div class="label">Sayfa 4 – 5</div>
  <div class="row"><div class="spread">
    <section class="page">
      <div class="eyebrow">Işık</div>
      <h2>${p.best === 'a' ? 'Bol ışık, <em>bol enerji</em>' : /[cd]/.test(g.spots) ? 'Işıkta <em>uysalım</em>' : 'Bol ışık, <em>ama dolaylı</em>'}</h2>
      <p class="lead">${esc(lightLead)}</p>
      ${lightMeter(g.spots, p.best)}
      <p style="margin-top:4.4mm">${esc(lightRest.join(' '))}</p>
      <div class="tip">
        ${ICON.hand}
        <div><h4>Gölge testi</h4><p>${shadowTip(g.spots, p.best)}</p></div>
      </div>
      <div class="duo">
        <div class="yes"><h4>Severim</h4><p>${esc(p.likes)}</p></div>
        <div class="no"><h4>Sevmem</h4><p>${esc(p.dislikes)}</p></div>
      </div>
      ${folio(4, p.name)}
    </section>

    <section class="page">
      <div class="eyebrow">Su</div>
      <h2>Sulamayı <em>saksıya</em> bırakın</h2>
      <div class="big-num"><strong>${g.weeks}</strong><span>Haftada bir<br/>hazneye bakın</span></div>
      <div class="water">
        ${POT_SECTION}
        <ol>
          ${waterSteps(g)}
        </ol>
      </div>
      <div class="log">
        <div class="head"><h3>Hazne çizelgesi</h3><span>Doldurduğunuz günü yazın</span></div>
        <div class="grid">${Array.from({ length: 12 }, (_, i) => `<div data-n="${i + 1}"></div>`).join('')}</div>
      </div>
      ${folio(5, p.name, true)}
    </section>
  </div></div>

  <div class="label">Sayfa 6 – 7</div>
  <div class="row"><div class="spread">
    <section class="page">
      <div class="eyebrow">Bakım ritmi</div>
      <h2>Yıl boyunca <em>ben</em></h2>
      <div class="season">
        <div class="months">${['O', 'Ş', 'M', 'N', 'M', 'H', 'T', 'A', 'E', 'E', 'K', 'A'].map((m, i) => `<div class="${i >= 2 && i <= 8 ? 'g' : 'r'}">${m}</div>`).join('')}</div>
        <div class="legend"><span><i style="background:#2F6B3A"></i>Büyüme dönemi</span><span><i style="background:#E3E8DC"></i>Dinlenme: büyüme yavaşlar</span></div>
      </div>
      <p class="growth">${esc(g.growth)}</p>
      <ul class="tasks">
        ${tasks.map(([k, v]) => `<li><span>${esc(k)}</span><div>${esc(v)}</div></li>`).join('\n        ')}
      </ul>
      <div class="climate wide">
        <div><small>Sıcaklık</small><strong>${esc(g.temp)}</strong></div>
        <div><small>Ortam</small><p>${esc(g.climate)}</p></div>
      </div>
      ${folio(6, p.name)}
    </section>

    <section class="page mint">
      <div class="eyebrow">Sorun giderme</div>
      <h2>Bir şey mi <em>var?</em></h2>
      <div class="issues">
        ${g.problems.map(([h, t]) => `<div class="issue"><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join('\n        ')}
      </div>
      <div class="faq">
        ${g.faq.map(([q, a]) => `<div><b>${esc(q)}</b><p>${esc(a)}</p></div>`).join('\n        ')}
      </div>
      <div class="notes"><h3>Notlarım</h3><div></div><div></div></div>
      ${folio(7, p.name, true)}
    </section>
  </div></div>

  <div class="label">Arka kapak</div>
  <div class="row"><div class="spread single">
    <section class="page dark back">
      <div class="frame"></div>
      <div class="eyebrow" style="color:#CDB083">Yanınızdayız</div>
      <h2>Aklınıza takılan <em>her şey</em> için</h2>
      <p>Bitkiniz iki haftadan uzun süre yorgun görünüyorsa bir fotoğrafını gönderin, birlikte bakalım. Hasarlı geldiyse ücretsiz yenisini yollarız.</p>
      <div class="contact">
        <div>${ICON.whatsapp}<div><small>WhatsApp</small><strong>${WHATSAPP}</strong></div></div>
        <div>${ICON.globe}<div><small>${esc(p.name)} bakım rehberi</small><strong class="url">${SITE}/bakim/${p.slug}</strong></div></div>
      </div>
      <div class="sign">
        <svg viewBox="-35 -35 70 98" style="width:7mm;color:#CDB083"><use href="#clover" /></svg>
        <span>Saye Plant · Özenle seçildi, özenle paketlendi</span>
      </div>
    </section>
  </div></div>

</main>
</body>
</html>
`
}

// Tüm kartlıkların kapaklarını gösteren sayfa.
function index(keys) {
  const items = keys.map((k) => {
    const p = plants[k], g = careGuides[k]
    const plant = art[k]()
    return `<a href="${p.slug}.html"><svg viewBox="-200 -300 400 390"><circle cx="0" cy="-120" r="128" fill="none" stroke="#CDB083" stroke-opacity=".3"/>${FRONT_OF_POT.has(k) ? POT + plant : plant + POT}</svg><b>${esc(p.name)}</b><span>${g.weeks} haftada bir · ${esc(p.level)}</span></a>`
  }).join('\n')
  return `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"/><title>Bakım Kartlıkları · Saye Plant</title>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=DM+Sans:wght@400;500&display=swap" rel="stylesheet"/>
<style>body{margin:0;background:#FBF8F2;font-family:"DM Sans",system-ui,sans-serif;color:#262B26;padding:48px 24px}
h1{font:600 40px/1 "Cormorant Garamond",Georgia,serif;color:#1F3529;text-align:center;margin:0 0 8px}
p{text-align:center;color:#5B7263;margin:0 0 36px;font-size:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:18px;max-width:1100px;margin:0 auto}
a{display:flex;flex-direction:column;align-items:center;gap:6px;background:#1F3529;border-radius:4px;padding:18px 12px 16px;text-decoration:none;transition:transform .2s}
a:hover{transform:translateY(-3px)}svg{width:100%;height:auto}
b{font:600 20px/1.1 "Cormorant Garamond",Georgia,serif;color:#FBF8F2;text-align:center}span{font-size:11px;letter-spacing:.08em;color:#CDB083}</style></head>
<body>${DEFS}<h1>Bakım Kartlıkları</h1><p>Her bitki için A6, 8 sayfalık kitapçık. Yazdırmak için kartlığı açıp Ctrl + P’ye basın.</p>
<div class="grid">${items}</div></body></html>`
}

// ---------------------------------------------------------------- Çalıştır
// Başka bir betik (ör. yesil.mjs) ortak parçaları içe aktarırken üretim çalışmasın.
export { DEFS, LOGO, POT, FRONT_OF_POT, ICON, POT_SECTION, monsteraFigure, esc, lowerTr, sentences, SPOTS, SPOT, careLabel, waterSteps }
export const findEdge = () => ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync)
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
const args = process.argv.slice(2)
const wantPdf = args.includes('--pdf')
const only = args.filter((a) => !a.startsWith('--'))
const keys = Object.keys(plants).filter((k) => !only.length || only.includes(plants[k].slug))
const missing = Object.keys(careGuides).filter((k) => !plants[k])
if (missing.length) console.warn('Kartlık bilgisi eksik bitkiler:', missing.join(', '))

mkdirSync(OUT, { recursive: true })
for (const k of keys) writeFileSync(join(OUT, `${plants[k].slug}.html`), card(k))
writeFileSync(join(OUT, 'index.html'), index(Object.keys(plants).sort((a, b) => plants[a].name.localeCompare(plants[b].name, 'tr'))))
console.log(`${keys.length} kartlık yazıldı → ${OUT}`)

if (wantPdf) {
  const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync)
  if (!edge) throw new Error('Microsoft Edge bulunamadı')
  mkdirSync(PDF, { recursive: true })
  for (const k of keys) {
    const { slug } = plants[k]
    rmSync(join(PDF, `${slug}.pdf`), { force: true })
    const file = join(PDF, `${slug}.pdf`)
    spawnSync(edge, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--user-data-dir=${join(tmpdir(), `saye-kart-pdf-${slug}`)}`,
      '--virtual-time-budget=8000', `--print-to-pdf=${file}`, pathToFileURL(join(OUT, `${slug}.html`)).href], { stdio: 'ignore' })
    // Edge, başlatıcısı kapandıktan sonra da yazmaya devam edebilir: dosya oluşup boyutu sabitlenene kadar bekle (en çok 40 sn).
    let last = -1
    for (let i = 0; i < 80; i++) {
      const size = existsSync(file) ? statSync(file).size : 0
      if (size > 0 && size === last) break
      last = size
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500)
    }
    console.log(`${last > 0 ? '✓' : '✗'} ${slug}.pdf`)
  }
}
}
