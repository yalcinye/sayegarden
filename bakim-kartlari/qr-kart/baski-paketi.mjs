// Saye Plant QR bakım kartı: matbaa paketi.
//   node bakim-kartlari/qr-kart/baski-paketi.mjs        → matbaa/*.html ve baski-rehberi.html (sunum)
//   node bakim-kartlari/qr-kart/baski-paketi.mjs --pdf  → ayrıca matbaa/*.pdf (Microsoft Edge ile)
// Katmanlar aynı sayfa ölçüsündedir (106 × 156 mm = 100 × 150 mm kesim + 3 mm taşma), üst üste birebir oturur:
//   kart-baski  : 4 renk baskı (1. sayfa ön yüz, 2. sayfa arka yüz)
//   kart-yaldiz : sıcak yaldız kalıbı, %100 siyah = yaldız
//   kart-lak    : lokal lak (spot UV) kalıbı, %100 siyah = lak
//   kart-prova  : onay için tek sayfa: iki yüz, kesim işaretleri, katmanlar ve notlar (baskıya gönderilmez)

import { writeFileSync, existsSync, rmSync, statSync, mkdirSync, readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { tmpdir } from 'node:os'
import { DEFS, findEdge } from '../build.mjs'
import { FRONT, BACK, CARD_CSS } from './kart.mjs'

const DIR = dirname(fileURLToPath(import.meta.url))
const OUT = join(DIR, 'matbaa')
mkdirSync(OUT, { recursive: true })
const qr = JSON.parse(readFileSync(join(DIR, 'qr-matris.json'), 'utf8'))
const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />'
const GFOIL = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="gfoil" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#A8823F"/><stop offset=".38" stop-color="#F5E1A4"/><stop offset=".55" stop-color="#C9A45C"/><stop offset=".72" stop-color="#FFF1C2"/><stop offset="1" stop-color="#B38D47"/></linearGradient>
</defs></svg>`

// Önerilen CMYK değerleri (FOGRA39 / kuşe kâğıt). Matbaa provasında bu değerler esas alınır.
export const COLORS = [
  ['Derin yeşil', '#173F28', 'C85 M45 Y85 K55', 'QR modülleri, koyu gölgeler'],
  ['Koyu yeşil', '#22553A', 'C84 M38 Y82 K38', 'Zemin kenarları'],
  ['Ana yeşil', '#2E6B47', 'C82 M30 Y80 K25', 'Zemin, marka rengi'],
  ['Işık yeşili', '#3C7F55', 'C78 M22 Y75 K12', 'Zeminin ortası (ışık)'],
  ['Yaprak yeşili', '#C7DEC0', 'C25 M3 Y28 K0', 'İtalik vurgular'],
  ['Altın', '#D9BE84', 'C15 M25 Y55 K0', 'Yaldız altı baskı, ince çizgiler'],
  ['Krem', '#FAF7EF', 'C2 M2 Y6 K0', 'QR paneli, yazılar'],
]

const page = (title, mode, body, extraCss = '') => `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8" /><title>${title}</title>${FONTS}
<!-- baski-paketi.mjs ile üretilir; elle düzenlemeyin. -->
<style>${CARD_CSS}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: #CFD8CB; display: flex; flex-wrap: wrap; gap: 10mm; justify-content: center; padding: 12mm; }
.card { flex-shrink: 0; }
@page { size: 106mm 156mm; margin: 0; }
@media print { body { display: block; padding: 0; background: none; } .card { break-after: page; } }
${extraCss}</style></head><body class="${mode}">${DEFS}${GFOIL}${body}</body></html>`

const layers = {
  'kart-baski': page('Saye Plant QR Kart · 4 renk baskı', 'm-print', FRONT + BACK),
  'kart-yaldiz': page('Saye Plant QR Kart · Yaldız kalıbı', 'm-foil', FRONT + BACK),
  'kart-lak': page('Saye Plant QR Kart · Lokal lak kalıbı', 'm-uv', FRONT + BACK),
}

// ---------------------------------------------------------------- Prova sayfası (A3 yatay)
const marks = () => {
  const L = [], g = 3, len = 5, gap = 2            // kesim çizgisi taşma payının 3 mm içinde
  for (const [x, y, sx, sy] of [[g, g, -1, -1], [106 - g, g, 1, -1], [g, 156 - g, -1, 1], [106 - g, 156 - g, 1, 1]]) {
    L.push(`<path d="M${x + sx * (g + gap)} ${y}h${sx * len}M${x} ${y + sy * (g + gap)}v${sy * len}"/>`)
  }
  return `<svg class="marks" viewBox="-12 -12 130 180" aria-hidden="true"><g stroke="#000" stroke-width=".2" fill="none">${L.join('')}</g>
    <rect x="3" y="3" width="100" height="150" fill="none" stroke="#E4007C" stroke-width=".25" stroke-dasharray="1.5 1"/>
    <rect x="9" y="9" width="88" height="138" fill="none" stroke="#00A0E3" stroke-width=".2" stroke-dasharray=".8 .8"/></svg>`
}
const proofCell = (card, cap, mode) => `<figure><div class="pc ${mode}">${card}${marks()}</div><figcaption>${cap}</figcaption></figure>`
const prova = `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8" /><title>Saye Plant QR Kart · Prova</title>${FONTS}
<style>${CARD_CSS}
* { box-sizing: border-box; margin: 0; padding: 0; }
@page { size: 420mm 297mm; margin: 0; }
body { width: 420mm; height: 297mm; background: #fff; color: #20302A; font-family: var(--sans); padding: 14mm 16mm; display: flex; flex-direction: column; }
header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: .4mm solid #173F28; padding-bottom: 4mm; }
header h1 { font: 600 20pt/1 var(--serif); color: #173F28; } header p { font-size: 8pt; color: #4F6B5A; text-align: right; line-height: 1.5; }
.row { display: flex; gap: 6mm; margin-top: 8mm; align-items: flex-start; }
figure { display: flex; flex-direction: column; align-items: center; gap: 3mm; }
figcaption { font: 700 7pt/1 var(--sans); letter-spacing: .18em; text-transform: uppercase; color: #4F6B5A; }
.pc { position: relative; width: 130mm; height: 180mm; padding: 12mm; }
.pc .marks { position: absolute; inset: 0; width: 130mm; height: 180mm; overflow: visible; }
.pc.m-foil .card, .pc.m-uv .card { outline: .2mm solid #ccc; }
.small .pc { width: 52mm; height: 72mm; padding: 4.8mm; } .small .pc .card { transform: scale(.4); transform-origin: 0 0; } .small .pc .marks { width: 52mm; height: 72mm; }
.small { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm 6mm; }
.notes { margin-top: 5mm; padding-top: 4mm; border-top: .3mm solid #C7DEC0; display: grid; grid-template-columns: repeat(5, 1fr); gap: 7mm; font-size: 7.6pt; line-height: 1.5; color: #33493D; }
.notes h3 { font: 600 11pt/1.2 var(--serif); color: #173F28; margin: 0 0 1.5mm; } .notes ul { padding-left: 4mm; margin-bottom: 4mm; }
.key { display: flex; gap: 6mm; font-size: 7.5pt; margin-top: 4mm; } .key span::before { content: ""; display: inline-block; width: 6mm; border-top: .5mm dashed; vertical-align: middle; margin-right: 2mm; }
.key .k1::before { border-color: #E4007C; } .key .k2::before { border-color: #00A0E3; }
</style></head><body>${DEFS}${GFOIL}
<header><h1>Saye Plant · QR bakım kartı — onay provası</h1><p>100 × 150 mm · çift yüz · 3 mm taşma payı<br/>QR: ${qr.url} · Bu sayfa baskıya gönderilmez.</p></header>
<div class="row">
  ${proofCell(FRONT, 'Ön yüz · 4 renk', 'm-print')}
  ${proofCell(BACK, 'Arka yüz · 4 renk', 'm-print')}
  <div>
    <div class="small">
      ${proofCell(FRONT, 'Ön · yaldız', 'm-foil')}${proofCell(BACK, 'Arka · yaldız', 'm-foil')}
      ${proofCell(FRONT, 'Ön · lak', 'm-uv')}${proofCell(BACK, 'Arka · lak', 'm-uv')}
    </div>
    <div class="key"><span class="k1">Kesim</span><span class="k2">Güvenli alan (kesimden 6 mm)</span></div>
  </div>
</div>
  <div class="notes">
    <div><h3>Kâğıt ve kaplama</h3><ul><li>350 g mat kuşe (ya da 400 g)</li><li>İki yüz kadife (soft-touch) selefon</li><li>Köşeler 4 mm yuvarlak kesim</li></ul></div>
    <div><h3>Yaldız</h3><ul><li>Parlak altın sıcak yaldız</li><li>Arka: logo, kabartmalı (yaldız + gofre); yonca ve çizgiler</li><li>Ön: “Aradığınız her şey burada”</li><li>QR kodun üstünde ve çevresinde yaldız yok</li></ul></div>
    <div><h3>Lokal lak</h3><ul><li>İki yüzde silik deve tabanı yaprakları</li><li>QR paneline lak yok (parlama okumayı bozar)</li></ul>
    <h3>Onay öncesi</h3><ul><li>QR, 3 farklı telefonla ve loş ışıkta okutulacak</li><li>Islak prova (gerçek kâğıt ve kaplama) istenecek</li></ul></div>
    <div style="grid-column: span 2"><h3>Renk (FOGRA39, kuşe)</h3><ul style="columns: 2">${COLORS.map(([n, h, c]) => `<li><b>${n}</b> ${c}</li>`).join('')}</ul></div>
  </div>
</body></html>`

for (const [name, html] of Object.entries(layers)) writeFileSync(join(OUT, name + '.html'), html)
writeFileSync(join(OUT, 'kart-prova.html'), prova)
console.log('matbaa/: kart-baski, kart-yaldiz, kart-lak, kart-prova (.html)')

// ---------------------------------------------------------------- Baskı rehberi (sunum)
const host = new URL(qr.url).host
const tiers = [
  ['Sade', '₺', 'Temiz ve dayanıklı', ['350 g mat kuşe', '4+4 renk baskı', 'İki yüz mat selefon', 'Düz köşe'], false],
  ['Premium', '₺₺', 'Dokununca fark edilen', ['350 g mat kuşe', '4+4 renk baskı', 'İki yüz kadife (soft-touch) selefon', 'Arka yüz logo: parlak altın yaldız', 'Ön yüz “Aradığınız her şey burada”: yaldız'], false],
  ['En özel', '₺₺₺', 'Kutuyu açan “vay” der', ['400 g mat kuşe', '4+4 renk baskı', 'İki yüz kadife (soft-touch) selefon', 'Logo: kabartmalı altın yaldız (yaldız + gofre)', 'Ön yüz satırı ve yonca çizgileri: yaldız', 'Yapraklar: lokal lak (parlak, dokulu)', 'Köşeler 4 mm yuvarlak'], true],
]
const fixes = [
  ['QR sessiz alanı', '≈ 3 modül (4,6 mm)', '4 modül (6,2 mm)', 'Okuyucuların istediği standart boşluk; kesim ve kaplama sonrası da garanti okuma.'],
  ['En küçük yazı', '5,6 pt', '6,5 pt (çoğu 6,8–7,2 pt)', 'Koyu zeminde açık renk yazı, 4 renk baskıda dolmasın ve renk saçağı yapmasın.'],
  ['Arka çerçeve', 'Kesime 5 mm', 'Kesime 7 mm', 'Giyotinde 1–1,5 mm kayma olur; çerçeve kenarlara eşit görünmeye devam eder.'],
  ['Yapraklar', 'PDF’te resim (≈ 290 dpi)', 'Tamamen vektör', 'Lak kalıbı jilet gibi keskin; büyütünce de bozulmaz.'],
  ['QR paneli gölgesi', 'Bulanık gölge', 'Kaldırıldı', 'Gölge PDF’te resme dönüşüyordu; baskıda temiz, düz bir panel daha şık.'],
  ['Logo rengi', 'Krem', 'Altın', 'Yaldızın altına aynı tonda baskı: yaldız yarım milim kaysa bile kenarda krem çizgi görünmez.'],
  ['Yaldız yazısı', '14 pt yarı kalın italik', '15 pt kalın italik', 'İnce serif çizgileri yaldızda kopar; kalın kesim temiz basılır.'],
  ['Katmanlar', 'Tek dosya', '4 renk + yaldız + lak, birebir hizalı', 'Matbaanın kalıp çıkarması için istediği düzen.'],
]
const spec = [
  ['Kesim ölçüsü', '100 × 150 mm'], ['Dosya ölçüsü', '106 × 156 mm (her kenarda 3 mm taşma)'], ['Güvenli alan', 'Yazılar kesimden en az 6 mm içeride'],
  ['Sayfa düzeni', '1. sayfa ön yüz (QR), 2. sayfa arka yüz (logo ve ilk gün fotoğrafı QR’ı)'], ['Renk', 'Dosya RGB vektör PDF; matbaa FOGRA39’a çevirir, değerler aşağıdaki tabloda'],
  ['Yaldız kalıbı', 'kart-yaldiz.pdf · %100 siyah = yaldız · en ince çizgi 0,4 mm'], ['Lak kalıbı', 'kart-lak.pdf · %100 siyah = lak · QR paneline lak yok'],
  ['QR', '48 mm, 33 × 33 modül (modül 1,45 mm), hata düzeltme H, koyu yeşil / krem; üstünde yaldız ve lak yok. Arka yüz: 27 mm, 29 × 29 modül, hata düzeltme M'], ['Yazı tipleri', 'Cormorant Garamond, DM Sans (PDF’e gömülü)'],
]
const mesaj = `Merhaba,

100 × 150 mm, çift yüzlü bir kart için fiyat teklifi rica ediyoruz.

• Adet: 500 / 1000 / 2000 (ayrı ayrı fiyat)
• Kâğıt: 400 g mat kuşe (alternatif 350 g)
• Baskı: 4+4 renk
• Kaplama: iki yüz kadife (soft-touch) selefon
• Sıcak yaldız: parlak altın; arka yüzde logo kabartmalı (yaldız + gofre), ön yüzde bir satır yazı
• Lokal lak: iki yüzde yaprak desenleri
• Köşe: 4 mm yuvarlak kesim

Dosyalar: PDF, 3 mm taşma payı. 4 renk baskı, yaldız ve lak kalıpları ayrı dosyalarda ve birebir hizalı.
Renkler RGB; FOGRA39’a çevirip ekteki CMYK değerleriyle kontrol etmenizi rica ederiz.
Seri baskıdan önce gerçek kâğıt ve kaplamayla ıslak prova istiyoruz.

Teşekkürler,
Saye Plant`
const rehber = `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Saye Plant · QR Kart Baskı Rehberi</title>${FONTS}
<!-- baski-paketi.mjs ile üretilir; elle düzenlemeyin. -->
<style>${CARD_CSS}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: #FAF7EF; color: #20302A; font-family: var(--sans); -webkit-font-smoothing: antialiased; }
.wrap { max-width: 1100px; margin: 0 auto; padding: 0 28px; }
.eyebrow { font: 600 12px/1 var(--sans); letter-spacing: .24em; text-transform: uppercase; color: #3C7F55; display: flex; align-items: center; gap: 10px; }
.eyebrow::before { content: ""; width: 26px; height: 1.5px; background: currentColor; }
h2 { font: 600 40px/1.05 var(--serif); color: #173F28; margin-top: 12px; letter-spacing: -.01em; }
h2 em { font-style: italic; font-weight: 500; color: #3C7F55; }
.lead2 { margin-top: 14px; max-width: 720px; font-size: 16px; line-height: 1.65; color: #4F6B5A; }
section.s { padding: 76px 0; }
.hero { background: radial-gradient(120% 90% at 50% 25%, #3C7F55, #2E6B47 55%, #173F28); color: #FAF7EF; padding: 70px 0 96px; overflow: hidden; }
.hero .eyebrow { color: #D9BE84; justify-content: center; } .hero .eyebrow::after { content: ""; width: 26px; height: 1.5px; background: currentColor; }
.hero > .wrap > h1 { font: 600 56px/1.02 var(--serif); text-align: center; margin-top: 16px; letter-spacing: -.015em; }
.hero > .wrap > h1 em { font-style: italic; font-weight: 500; color: #C7DEC0; }
.hero p.lead { text-align: center; max-width: 640px; margin: 16px auto 0; font-size: 17px; line-height: 1.6; color: rgba(250,247,239,.84); }
.stage { display: flex; justify-content: center; gap: 56px; margin-top: 56px; flex-wrap: wrap; }
.stage figure { display: flex; flex-direction: column; align-items: center; gap: 18px; }
.stage .holder { width: calc(100mm * .78); height: calc(150mm * .78); border-radius: calc(4mm * .78); overflow: hidden; box-shadow: 0 30px 60px rgba(0,0,0,.4), 0 6px 14px rgba(0,0,0,.25); }
.stage .card { transform: scale(.78) translate(-3mm, -3mm); transform-origin: 0 0; }
.stage figure:first-child .holder { transform: rotate(-3deg); } .stage figure:last-child .holder { transform: rotate(2.5deg) translateY(12px); }
.stage figcaption { font: 600 12px/1 var(--sans); letter-spacing: .2em; text-transform: uppercase; color: #D9BE84; }
.chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 42px; }
.chips span { font: 600 13px/1 var(--sans); padding: 10px 16px; border-radius: 30px; background: rgba(250,247,239,.1); border: 1px solid rgba(250,247,239,.22); }
.tiers { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 36px; align-items: stretch; }
.tier { border: 1px solid #C7DEC0; border-radius: 14px; padding: 28px 26px; background: #fff; position: relative; }
.tier.rec { background: #2E6B47; color: #FAF7EF; border-color: #2E6B47; box-shadow: 0 20px 40px rgba(23,63,40,.25); transform: translateY(-8px); }
.tier .badge { position: absolute; top: -12px; left: 26px; background: #D9BE84; color: #173F28; font: 700 11px/1 var(--sans); letter-spacing: .16em; padding: 7px 12px; border-radius: 20px; text-transform: uppercase; }
.tier b { font: 600 28px/1 var(--serif); display: block; } .tier .cost { float: right; font: 700 15px/1 var(--sans); color: #A9864C; letter-spacing: .1em; } .tier.rec .cost { color: #D9BE84; }
.tier i { display: block; margin-top: 8px; font: italic 500 17px/1.3 var(--serif); color: #3C7F55; } .tier.rec i { color: #C7DEC0; }
.tier ul { list-style: none; margin-top: 18px; display: grid; gap: 9px; font-size: 14.5px; line-height: 1.45; }
.tier li { padding-left: 22px; position: relative; } .tier li::before { content: "✓"; position: absolute; left: 0; color: #3C7F55; font-weight: 700; } .tier.rec li::before { color: #D9BE84; }
.layers { display: grid; grid-template-columns: repeat(3, 1fr); gap: 26px; margin-top: 36px; }
.layers figure { background: #fff; border: 1px solid #E3EFDC; border-radius: 14px; padding: 22px; display: flex; flex-direction: column; align-items: center; gap: 14px; }
.layers .pair { display: flex; gap: 10px; }
.layers .mini { width: calc(106mm * .34); height: calc(156mm * .34); overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,.12); }
.layers .mini .card { transform: scale(.34); transform-origin: 0 0; }
.layers figcaption { text-align: center; } .layers figcaption b { display: block; font: 600 21px/1.2 var(--serif); color: #173F28; } .layers figcaption span { font-size: 13.5px; color: #4F6B5A; line-height: 1.5; }
table { width: 100%; border-collapse: collapse; margin-top: 30px; }
.fix td { padding: 15px 12px 15px 0; border-top: 1px solid #C7DEC0; vertical-align: top; font-size: 14.5px; line-height: 1.5; color: #4F6B5A; }
.fix td:first-child { font: 600 18px/1.3 var(--serif); color: #173F28; width: 170px; }
.fix .was { color: #B1543F; text-decoration: line-through; white-space: nowrap; } .fix .now { color: #2E6B47; font-weight: 700; white-space: nowrap; }
.green { background: #2E6B47; color: #FAF7EF; } .green h2 { color: #FAF7EF; } .green h2 em { color: #C7DEC0; } .green .eyebrow { color: #D9BE84; }
.spec td { padding: 14px 0; border-top: 1px solid rgba(250,247,239,.18); vertical-align: top; font-size: 15px; line-height: 1.5; }
.spec td:first-child { width: 190px; font: 700 11px/2 var(--sans); letter-spacing: .18em; text-transform: uppercase; color: #D9BE84; }
.swatches { display: grid; grid-template-columns: repeat(7, 1fr); gap: 12px; margin-top: 30px; }
.sw div { height: 70px; border-radius: 10px; border: 1px solid rgba(250,247,239,.25); }
.sw b { display: block; margin-top: 10px; font: 600 15px/1.2 var(--serif); } .sw span { display: block; font-size: 12px; line-height: 1.45; color: rgba(250,247,239,.75); margin-top: 3px; }
.warn { margin-top: 30px; display: grid; grid-template-columns: 56px 1fr; gap: 18px; background: #FFF6E3; border: 1px solid #E8CF97; border-radius: 14px; padding: 24px; }
.warn .ic { width: 56px; height: 56px; border-radius: 50%; background: #D9BE84; color: #173F28; display: grid; place-items: center; font: 700 26px/1 var(--serif); }
.warn b { font: 600 22px/1.2 var(--serif); color: #173F28; } .warn p { margin-top: 6px; font-size: 15px; line-height: 1.6; color: #5A4A2A; }
.steps { counter-reset: s; display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px 40px; margin-top: 30px; list-style: none; }
.steps li { counter-increment: s; position: relative; padding-left: 46px; font-size: 15px; line-height: 1.55; color: #4F6B5A; }
.steps li::before { content: counter(s); position: absolute; left: 0; top: -2px; width: 32px; height: 32px; border-radius: 50%; background: #E3EFDC; color: #2E6B47; display: grid; place-items: center; font: 700 14px/1 var(--sans); }
.steps b { color: #173F28; }
.msg { margin-top: 26px; position: relative; } .msg pre { white-space: pre-wrap; font: 14.5px/1.65 var(--sans); background: #fff; border: 1px solid #C7DEC0; border-radius: 14px; padding: 26px 28px; color: #20302A; }
.msg button { position: absolute; top: 16px; right: 16px; font: 600 13px/1 var(--sans); background: #2E6B47; color: #FAF7EF; border: 0; border-radius: 30px; padding: 10px 16px; cursor: pointer; }
.files { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-top: 26px; }
.files div { border: 1px solid #C7DEC0; border-radius: 12px; padding: 16px 18px; font-size: 14px; color: #4F6B5A; line-height: 1.5; } .files b { display: block; color: #173F28; font-size: 15px; }
.src { margin-top: 18px; font-size: 13px; line-height: 1.8; color: #4F6B5A; } .src a { color: #2E6B47; }
footer { text-align: center; padding: 30px 0 60px; font: 600 11px/1 var(--sans); letter-spacing: .22em; text-transform: uppercase; color: #4F6B5A; }
@media (max-width: 860px) { .tiers, .layers, .files, .steps { grid-template-columns: 1fr; } .tier.rec { transform: none; } .swatches { grid-template-columns: repeat(2, 1fr); } .hero > .wrap > h1 { font-size: 38px; } .fix td:first-child { width: auto; } }
</style></head><body>${DEFS}${GFOIL}

<header class="hero"><div class="wrap">
  <div class="eyebrow">Saye Plant · Baskı rehberi</div>
  <h1>Bakım kartının <em>en özel hâli</em></h1>
  <p class="lead">Kadife dokulu kâğıt, kabartmalı altın yaldız ve parlak lak yapraklar. Kart, matbaa kurallarına göre baştan denetlendi; dosyalar baskıya hazır.</p>
  <div class="stage m-preview">
    <figure><div class="holder">${FRONT}</div><figcaption>Ön yüz</figcaption></figure>
    <figure><div class="holder">${BACK}</div><figcaption>Arka yüz</figcaption></figure>
  </div>
  <div class="chips"><span>100 × 150 mm</span><span>400 g mat kuşe</span><span>Kadife selefon</span><span>Kabartmalı altın yaldız</span><span>Lokal lak</span><span>4 mm yuvarlak köşe</span></div>
</div></header>

<section class="s"><div class="wrap">
  <div class="eyebrow">Seçenekler</div>
  <h2>Üç seviye, <em>tek tasarım</em></h2>
  <p class="lead2">Dosyalar üç seviyeye de uygun hazırlandı: yaldız ve lak istemezseniz yalnızca 4 renk dosyasını gönderirsiniz; logo yine altın renkte basılır. Fiyatlar matbaaya, adede ve kaplamaya göre çok değiştiği için rakam vermiyorum; aşağıdaki mesajla üç seviyeye ayrı teklif alın.</p>
  <div class="tiers">${tiers.map(([n, c, t, items, rec]) => `<div class="tier${rec ? ' rec' : ''}">${rec ? '<span class="badge">Önerim</span>' : ''}<span class="cost">${c}</span><b>${n}</b><i>${t}</i><ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>
</div></section>

<section class="s" style="padding-top:0"><div class="wrap">
  <div class="eyebrow">Katmanlar</div>
  <h2>Matbaa kartı <em>üç katmanda</em> basar</h2>
  <p class="lead2">Önce 4 renk baskı yapılır, kaplama çekilir; sonra yaldız ve lak ayrı kalıplarla üstüne gelir. Üç dosya aynı ölçüde ve birebir hizalı.</p>
  <div class="layers">
    <figure><div class="pair"><div class="mini m-print">${FRONT}</div><div class="mini m-print">${BACK}</div></div><figcaption><b>4 renk baskı</b><span>kart-baski.pdf · zemin, yazılar, QR</span></figcaption></figure>
    <figure><div class="pair"><div class="mini m-foil">${FRONT}</div><div class="mini m-foil">${BACK}</div></div><figcaption><b>Altın yaldız</b><span>kart-yaldiz.pdf · siyah = yaldız. Logonun damarları boş bırakıldı, yeşil içinden görünür.</span></figcaption></figure>
    <figure><div class="pair"><div class="mini m-uv">${FRONT}</div><div class="mini m-uv">${BACK}</div></div><figcaption><b>Lokal lak</b><span>kart-lak.pdf · siyah = lak. Kadife zeminde yapraklar parlar ve elle hissedilir.</span></figcaption></figure>
  </div>
</div></section>

<section class="s" style="padding-top:0"><div class="wrap">
  <div class="eyebrow">Denetim</div>
  <h2>Baskı için <em>düzelttiklerim</em></h2>
  <table class="fix">${fixes.map(([a, w, n, why]) => `<tr><td>${a}</td><td><span class="was">${w}</span> → <span class="now">${n}</span></td><td>${why}</td></tr>`).join('')}</table>
</div></section>

<section class="s green"><div class="wrap">
  <div class="eyebrow">Matbaa için</div>
  <h2>Teknik <em>föy</em></h2>
  <table class="spec">${spec.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>
  <div class="swatches">${COLORS.map(([n, h, c, u]) => `<div class="sw"><div style="background:${h}"></div><b>${n}</b><span>${c}<br/>${u}</span></div>`).join('')}</div>
</div></section>

<section class="s"><div class="wrap">
  <div class="eyebrow">Baskıdan önce</div>
  <h2>Onay <em>adımları</em></h2>
  <div class="warn"><div class="ic">!</div><div><b>QR şu an geçici adreste: ${host}</b><p>Seri baskıdan önce alan adınızı netleştirelim. Alan adı gelince QR’ı ve kartın altındaki adresi yeni adresle tek komutla yeniden üretirim; basılmış kartlar boşa gitmez. Bu adresle basarsanız da kartlar çalışmaya devam eder: sitenin /qr yönlendirmesi kaldığı sürece kod hep Bakım Kütüphanesi’ni açar.</p></div></div>
  <ol class="steps">
    <li><b>Alan adını netleştirin,</b> QR’ı son adresle üreteyim.</li>
    <li><b>Teklif alın:</b> aşağıdaki mesajı 2–3 matbaaya gönderin.</li>
    <li><b>Matbaanın şartnamesini isteyin;</b> yaldız ve lak dosyalarını kendi şablonlarına oturtmamı isterlerse yaparım.</li>
    <li><b>Islak prova isteyin:</b> gerçek kâğıt, kaplama, yaldız ve lak ile bir iki adet.</li>
    <li><b>Provada QR’ı okutun:</b> 3 farklı telefon (eski bir model dahil), loş ışık, 20–30 cm mesafe.</li>
    <li><b>Renge bakın:</b> yeşil, sitedeki yeşile yakın mı? Yaldız logoya tam oturmuş mu?</li>
  </ol>
</div></section>

<section class="s" style="padding-top:0"><div class="wrap">
  <div class="eyebrow">Hazır metin</div>
  <h2>Matbaaya <em>gönderilecek mesaj</em></h2>
  <div class="msg"><button onclick="navigator.clipboard.writeText(document.getElementById('m').innerText).then(()=>{this.textContent='Kopyalandı ✓'})">Kopyala</button><pre id="m">${mesaj}</pre></div>
  <div class="eyebrow" style="margin-top:56px">Dosyalar</div>
  <div class="files">
    <div><b>matbaa/kart-baski.pdf</b>4 renk baskı, 2 sayfa (ön, arka), 106 × 156 mm, tamamen vektör</div>
    <div><b>matbaa/kart-yaldiz.pdf</b>Yaldız kalıbı, aynı ölçü, %100 siyah</div>
    <div><b>matbaa/kart-lak.pdf</b>Lokal lak kalıbı, aynı ölçü, %100 siyah</div>
    <div><b>matbaa/kart-prova.pdf</b>A3 onay sayfası: kesim işaretleri, katmanlar, notlar (baskıya gitmez)</div>
  </div>
  <div class="eyebrow" style="margin-top:56px">Kaynaklar</div>
  <p class="src">
    <a href="https://www.bidolubaski.com/themes/custom/bdbv2/files/bdb/tasarim-yukleme-genel-uyarilar.pdf">Bidolu Baskı · tasarım yükleme uyarıları</a> ·
    <a href="https://www.zazzle.com.au/hc/article/designing_hot_stamped_foil_some_concepts_and_guidance-26319554002711">Zazzle · sıcak yaldız tasarım rehberi</a> ·
    <a href="https://route1print6924151192406.freshdesk.com/support/solutions/articles/202000059758-limitations-of-spot-uv-foil">Route 1 Print · lak ve yaldız sınırları</a> ·
    <a href="https://www.4over4.com/help/artwork-and-design/line-art-and-text-recommendations-for-spot-uv-and-foil">4OVER4 · yaldız ve lak çizgi/yazı önerileri</a> ·
    <a href="https://support.moo.com/hc/en-us/articles/7990289486996-Using-QR-codes-with-MOO">MOO · QR kod ve yaldız</a> ·
    <a href="https://www.uniqode.com/blog/qr-code-best-practices/qr-code-printing-guideline">Uniqode · QR baskı rehberi</a>
  </p>
</div></section>
<footer>Saye Plant · Özenle seçildi, özenle paketlendi</footer>
</body></html>`
writeFileSync(join(DIR, 'baski-rehberi.html'), rehber)
console.log('baski-rehberi.html yazıldı')

// ---------------------------------------------------------------- PDF
function pdf(name) {
  const file = join(OUT, name + '.pdf')
  rmSync(file, { force: true })
  spawnSync(findEdge(), ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--user-data-dir=${join(tmpdir(), 'saye-matbaa-' + name)}`,
    '--virtual-time-budget=9000', `--print-to-pdf=${file}`, pathToFileURL(join(OUT, name + '.html')).href], { stdio: 'ignore' })
  let last = -1
  for (let i = 0; i < 90; i++) {
    const size = existsSync(file) ? statSync(file).size : 0
    if (size > 0 && size === last) break
    last = size
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500)
  }
  console.log(`${last > 0 ? '✓' : '✗'} matbaa/${name}.pdf`)
}
if (process.argv.includes('--pdf')) for (const n of [...Object.keys(layers), 'kart-prova']) pdf(n)
