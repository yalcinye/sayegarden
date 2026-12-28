// Saye Plant QR bakım kartı: iki yüzlü, 100 × 150 mm (her kenarda 3 mm taşma payıyla 106 × 156 mm).
//   node bakim-kartlari/qr-kart/kart.mjs        → baski.html (matbaa) ve sunum.html
//   node bakim-kartlari/qr-kart/kart.mjs --pdf  → ayrıca kart-baski.pdf (Microsoft Edge ile)
// QR kodu qr-matris.json'dan çizilir. Adres https://www.sayeplant.com/qr; sitede vercel.json bu adresi /bakim'e yönlendirir.
// Alan adı değişince: yeni adresle qr-matris.json yeniden üretilir (npm "qrcode" paketi, hata düzeltme H), kart yeniden basılır.
// Arka yüzdeki küçük QR qr-matris-foto.json'dandır: /foto adresi vercel.json ile ilk gün fotoğrafı sayfasına (/ilk-gun) gider.
// Yalnızca QR'ın açtığı sayfa değişecekse kartı yeniden basmaya gerek yok: vercel.json'daki yönlendirme değiştirilir.

import { readFileSync, writeFileSync, existsSync, rmSync, statSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { tmpdir } from 'node:os'
import { DEFS, findEdge } from '../build.mjs'

const DIR = dirname(fileURLToPath(import.meta.url))
const qr = JSON.parse(readFileSync(join(DIR, 'qr-matris.json'), 'utf8'))
const qrFoto = JSON.parse(readFileSync(join(DIR, 'qr-matris-foto.json'), 'utf8'))
const WHATSAPP = '+90 539 989 29 29'
// Kartın altında yazan adres QR ile aynı alan adını kullanır (www'suz, kısa hâli).
const shortUrl = new URL(qr.url).host.replace('www.', '') + '/bakim'

const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />'

// QR: koyu modüller satır satır birleştirilir; ortada yonca logosu (H seviyesi bu kadar örtüyü rahat tolere eder).
function qrPath(qr) {
  const n = qr.size
  let d = ''
  qr.rows.forEach((row, y) => {
    for (let x = 0; x < n; ) {
      if (row[x] === '1') {
        let e = x
        while (e < n && row[e] === '1') e++
        d += `M${x} ${y}h${e - x}v1h${x - e}Z`
        x = e
      } else x++
    }
  })
  return d
}
function qrSvg() {
  const n = qr.size, d = qrPath(qr), c = n / 2
  return `<svg class="qr" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR kod: ${qr.url}">
    <path d="${d}" fill="#173F28"/>
    <circle cx="${c}" cy="${c}" r="3.9" fill="#FAF7EF" shape-rendering="geometricPrecision"/>
    <g transform="translate(${c} ${c - .55}) scale(.072)" style="color:#2E6B47" shape-rendering="geometricPrecision"><use href="#clover"/></g>
  </svg>`
}

const ICONS = [
  ['Sulama', '<path d="M12 3c3.6 4.4 6 7.7 6 10.7A6 6 0 0 1 6 13.7C6 10.7 8.4 7.4 12 3Z"/>'],
  ['Işık', '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>'],
  ['Beslenme', '<path d="M12 21V9"/><path d="M12 13c-4 0-6.5-2.5-6.5-6.5 4 0 6.5 2.5 6.5 6.5Z"/><path d="M12 10c0-3.6 2.2-6 6-6 0 3.6-2.2 6-6 6Z"/>'],
  ['Sorun giderme', '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>'],
]

// Vektör yaprak: maske yerine kırpma + çift-tek dolgu. Maske PDF'te düşük çözünürlüklü resme dönüşür; bu hep vektör kalır.
const LEAF_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <clipPath id="leafclip"><path d="M0-6C-14 4-50 0-58-40C-66-82-40-120 6-136C40-116 64-84 58-42C52-2 16 4 0-6Z"/></clipPath>
  <path id="leaf-v" clip-path="url(#leafclip)" fill-rule="evenodd" d="M-90 -140h180v170h-180Z M-5 -26L-88 -32L-88 -26Z M-5 -48L-88 -56L-88 -50Z M-5 -70L-88 -80L-88 -74Z M-5 -92L-88 -106L-88 -100Z M9 -32L92 -41L92 -35Z M9 -56L92 -65L92 -59Z M9 -80L92 -92L92 -86Z M9 -102L92 -118L92 -112Z M-19.5 -64a3.5 7 0 1 0 7 0a3.5 7 0 1 0 -7 0Z M13.5 -74a3.5 7 0 1 0 7 0a3.5 7 0 1 0 -7 0Z"/>
</defs></svg>`
const bgLeaf = (pos, w, rot, op) => `<svg class="bgleaf uv" style="${pos};width:${w}mm" viewBox="-70 -142 140 150" aria-hidden="true"><g transform="rotate(${rot} 0 -68)"><use href="#leaf-v" fill="#fff" opacity="${op}"/></g></svg>`

// Arka yüz logosu yaldız katmanındadır: baskıda altın renginde basılır, üstüne altın yaldız ve kabartma gelir.
const LOGO_BIG = `<svg class="logo-big foil" viewBox="0 0 150 70" aria-label="Saye Plant">
  <g transform="translate(24 32) scale(.62)"><use href="#clover"/></g>
  <text x="50" y="35" font-family="Cormorant Garamond, Georgia, serif" font-weight="700" font-size="21" letter-spacing="1.3" style="fill:var(--foil-fill, currentColor)">SAYE</text>
  <text x="42" y="55" font-family="Cormorant Garamond, Georgia, serif" font-weight="700" font-size="21" letter-spacing="1.3" style="fill:var(--foil-fill, currentColor)">PLANT</text>
</svg>`

// Kartın ön yüzü: QR ve "aradığınız her şey burada".
export const FRONT = `<section class="card front">${LEAF_DEFS}
  ${bgLeaf('left:-20mm;top:-16mm', 56, 150, .06)}${bgLeaf('right:-22mm;bottom:-18mm', 60, -30, .06)}
  <div class="safe">
    <div class="kicker">Saye Plant · Bakım rehberi</div>
    <h1>Bitkinize nasıl bakacağınız <em>tek dokunuş uzakta</em></h1>
    <div class="panel">
      ${qrSvg()}
      <div class="scan"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>Kameranızı QR koda tutun</div>
    </div>
    <p class="here foil">Aradığınız her şey burada</p>
    <div class="icons">${ICONS.map(([t, p]) => `<div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${p}</svg><span>${t}</span></div>`).join('')}</div>
    <p class="how">Açılan sayfada bitkinizi seçin; ışığını, suyunu ve beslenmesini adım adım okuyun.</p>
    <div class="foot">
      <span><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.2A9.8 9.8 0 0 0 3.6 17l-1.3 4.8 4.9-1.3A9.8 9.8 0 1 0 12 2.2Zm0 17.9c-1.5 0-3-.4-4.2-1.2l-.3-.2-2.9.8.8-2.8-.2-.3A8.1 8.1 0 1 1 12 20.1Zm4.5-6c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>${WHATSAPP}</span>
      <span>${shortUrl}</span>
    </div>
  </div>
</section>`

// Kartın arka yüzü: logo ve karşılama.
export const BACK = `<section class="card back">${LEAF_DEFS}
  ${bgLeaf('left:-24mm;bottom:-20mm', 70, 28, .07)}${bgLeaf('right:-26mm;top:-22mm', 66, -152, .06)}
  <div class="frame"></div>
  <div class="safe">
    ${LOGO_BIG}
    <div class="rule foil"><i></i><svg viewBox="-35 -35 70 98"><use href="#clover"/></svg><i></i></div>
    <p class="welcome">Yeni yeşil dostunuz<br/><em>evine ulaştı.</em></p>
    <p class="sub">Her bitkimizi formuna ve yaprak sağlığına bakarak seçiyor, kendi kendini sulayan saksısında özenle paketliyoruz.</p>
    <div class="foto">
      <svg class="qr" viewBox="0 0 ${qrFoto.size} ${qrFoto.size}" shape-rendering="crispEdges" role="img" aria-label="QR kod: ${qrFoto.url}"><path d="${qrPath(qrFoto)}" fill="#173F28"/></svg>
      <div><b>İlk gün fotoğrafı</b><p>Kodu okutun, bitkinizin fotoğrafını 48 saat içinde gönderin; 30 günlük garantiniz geçerli olsun.</p></div>
      <div class="no"><span>Sipariş no</span><i></i></div>
    </div>
    <div class="sign">Özenle seçildi · Özenle paketlendi</div>
  </div>
</section>`

export const CARD_CSS = `
:root { --g900:#173F28; --g800:#22553A; --g700:#2E6B47; --g600:#3C7F55; --g300:#9CC59A; --g200:#C7DEC0; --cream:#FAF7EF; --gold:#D9BE84;
  --serif:"Cormorant Garamond", Georgia, serif; --sans:"DM Sans", system-ui, sans-serif; }
.card { width: 106mm; height: 156mm; position: relative; overflow: hidden; color: var(--cream); font-family: var(--sans);
  background: radial-gradient(120% 85% at 50% 40%, var(--g600) 0%, var(--g700) 55%, var(--g800) 100%); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.card .bgleaf { position: absolute; pointer-events: none; overflow: visible; }
/* Kesim çizgisi 3 mm içeride; yazılar kesimden en az 6 mm içeride (güvenli alan). */
.card .safe { position: absolute; inset: 9mm; display: flex; flex-direction: column; align-items: center; text-align: center; }

.front .kicker { font: 600 6.8pt/1 var(--sans); letter-spacing: .26em; text-transform: uppercase; color: var(--gold); display: flex; align-items: center; gap: 2mm; margin-top: 1mm; }
.front .kicker::before, .front .kicker::after { content: ""; width: 6mm; height: .35mm; background: currentColor; }
.front h1 { font: 600 19pt/1.02 var(--serif); letter-spacing: -.01em; margin-top: 3.6mm; max-width: 78mm; }
.front h1 em { font-style: italic; font-weight: 500; color: var(--g200); }
/* QR çevresinde en az 4 modül (≈ 6,1 mm) sessiz alan bırakılır; gölge yok (baskıda düşük çözünürlüklü resme dönüşür). */
.front .panel { margin-top: 4.4mm; background: var(--cream); border-radius: 4mm; padding: 6.2mm 6.2mm 3.6mm; }
.front .qr { width: 48mm; height: 48mm; display: block; }
.front .scan { display: flex; align-items: center; justify-content: center; gap: 1.4mm; margin-top: 2.2mm; font: 600 6.8pt/1 var(--sans); letter-spacing: .05em; color: var(--g700); }
.front .scan svg { width: 3.6mm; height: 3.6mm; }
.front .here { font: italic 700 15pt/1 var(--serif); color: var(--gold); margin-top: 4.2mm; }
.front .icons { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5mm; margin-top: 3mm; width: 86mm; }
.front .icons div { display: flex; flex-direction: column; align-items: center; gap: 1.2mm; }
.front .icons svg { width: 9mm; height: 9mm; padding: 2mm; border-radius: 50%; background: rgba(250,247,239,.12); color: var(--cream); }
.front .icons span { font: 700 6.5pt/1.15 var(--sans); letter-spacing: .05em; text-transform: uppercase; color: var(--cream); white-space: nowrap; }
.front .how { font-size: 7pt; line-height: 1.45; color: rgba(250,247,239,.88); margin-top: 2.8mm; max-width: 70mm; }
.front .foot { margin-top: auto; width: 100%; display: flex; justify-content: space-between; align-items: center; padding-top: 2.4mm; border-top: .3mm solid rgba(250,247,239,.2); font: 600 6.8pt/1 var(--sans); color: var(--cream); }
.front .foot span { display: inline-flex; align-items: center; gap: 1.3mm; }
.front .foot svg { width: 3.4mm; height: 3.4mm; color: var(--gold); }

/* Çerçeve kesimden 7 mm içeride: 1–1,5 mm kesim kayması gözle fark edilmez. Yaldız değil, baskıdır. */
.back .frame { position: absolute; inset: 10mm; border: .35mm solid rgba(217,190,132,.5); border-radius: 2mm; }
.back .safe { justify-content: flex-start; padding-top: 7mm; }
.back .logo-big { width: 56mm; height: auto; }
.back .rule { display: flex; align-items: center; gap: 2.4mm; margin-top: 4.5mm; }
.back .rule i { width: 14mm; height: .4mm; background: var(--foil-bg, currentColor); }
.back .rule svg { width: 4.2mm; height: 6mm; }
.back .welcome { font: 600 17pt/1.12 var(--serif); margin-top: 4.5mm; }
.back .welcome em { font-style: italic; font-weight: 500; color: var(--g200); }
.back .sub { font-size: 7.2pt; line-height: 1.55; color: rgba(250,247,239,.88); margin-top: 3mm; max-width: 64mm; }
/* İlk gün fotoğrafı: 27 mm QR, çevresinde 4 modül (≈ 3,8 mm) sessiz alan; üstünde yaldız ve lak yok. */
.back .foto { position: absolute; bottom: 12mm; left: 6mm; right: 6mm; display: grid; grid-template-columns: auto 1fr; align-items: center; column-gap: 5mm; background: var(--cream); border-radius: 3mm; padding: 4mm; text-align: left; color: var(--g900); }
.back .foto .qr { width: 27mm; height: 27mm; }
/* Elle doldurulur: yazı için 8 mm yükseklik. */
.back .foto .no { grid-column: 1 / -1; display: flex; align-items: flex-end; gap: 2.5mm; height: 8mm; margin-top: 2mm; }
.back .foto .no span { font: 600 12pt/1 var(--serif); }
.back .foto .no i { flex: 1; border-bottom: .3mm solid var(--g700); }
.back .foto b { display: block; font: 600 15pt/1.05 var(--serif); }
.back .foto p { font: 500 7.2pt/1.5 var(--sans); margin-top: 1.8mm; color: var(--g800); }
.back .sign { position: absolute; bottom: 5mm; left: 0; right: 0; font: 600 6.5pt/1 var(--sans); letter-spacing: .2em; text-transform: uppercase; color: rgba(250,247,239,.72); }

/* Yaldız (.foil) ve lokal lak (.uv) katmanları. Baskıda yaldızlı öğeler altın renkte basılır; damar çizgileri yaldızsız kalıp yeşili gösterir. */
.card .foil { color: var(--gold); --vein: var(--g700); }
.card .here.foil { background: var(--foil-bg, none); -webkit-background-clip: text; background-clip: text; }
/* m-foil / m-uv: matbaanın kalıp dosyaları. Yalnız ilgili öğeler %100 siyah, gerisi beyaz. */
.m-foil .card, .m-uv .card { background: #fff; }
.m-foil .card *, .m-uv .card * { visibility: hidden; }
.m-foil .card .foil, .m-foil .card .foil * { visibility: visible; color: #000; --vein: #fff; --foil-fill: #000; --foil-bg: #000; }
.m-uv .card .uv, .m-uv .card .uv * { visibility: visible; }
.m-uv .card .uv use { fill: #000; opacity: 1; }
/* m-preview: sunum için yaldızın parlaklığı ve lakın ışıltısı taklit edilir. */
.m-preview .card .foil { --foil-fill: url(#gfoil); --petal: url(#gfoil); --foil-bg: linear-gradient(100deg, #A8823F, #F5E1A4 38%, #C9A45C 55%, #FFF1C2 72%, #B38D47); }
.m-preview .card .here.foil { color: transparent; }
.m-preview .card .uv use { opacity: .13; }
.m-preview .card .uv { filter: drop-shadow(-.3mm -.3mm .2mm rgba(255,255,255,.18)); }

`

// ---------------------------------------------------------------- Matbaa dosyası
const print = `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8" /><title>Saye Plant QR Bakım Kartı · Baskı</title>${FONTS}
<!-- kart.mjs ile üretilir. 2 sayfa: 1 ön yüz (QR), 2 arka yüz (logo). 106 × 156 mm = 100 × 150 mm kesim + 3 mm taşma payı. -->
<style>${CARD_CSS}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: #CFD8CB; display: flex; gap: 10mm; justify-content: center; padding: 12mm; }
@page { size: 106mm 156mm; margin: 0; }
@media print { body { display: block; padding: 0; background: none; } .card { break-after: page; } }
</style></head><body>${DEFS}${FRONT}${BACK}</body></html>`

// ---------------------------------------------------------------- Sunum
const steps = [
  ['Kutu açılır', 'Bitkiyle birlikte gelen kart, kutunun içinde müşteriyi karşılar.', '<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M4 9l3-5h10l3 5M12 9v11"/>'],
  ['QR okutulur', 'Telefon kamerası yeter, uygulama gerekmez. Kod sitemizi açar.', '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M9 7h2v2H9zM13 7h2v2h-2zM9 11h2v2H9zM13 12h2"/>'],
  ['Bitki seçilir', 'Bakım Kütüphanesi’nde bitkisini bulur; ışık, su, beslenme, sorun giderme.', '<path d="M12 21V9"/><path d="M12 13c-4 0-6.5-2.5-6.5-6.5 4 0 6.5 2.5 6.5 6.5Z"/><path d="M12 10c0-3.6 2.2-6 6-6 0 3.6-2.2 6-6 6Z"/>'],
]
const specs = [
  ['Ebat', '100 × 150 mm (kartpostal boyu)', 'Dosya her kenarda 3 mm taşma payıyla 106 × 156 mm hazırlandı.'],
  ['Baskı', 'Çift yüz, 4 renk', 'Ön yüz QR, arka yüz logo.'],
  ['Kâğıt', '350 g mat kuşe', 'Dokulu bir görünüm isterseniz 300–350 g doğal kâğıt.'],
  ['Kaplama', 'Mat selefon (iki yüz)', 'Yeşili derin gösterir, nemli ellerde ve kutuda yıpranmaz.'],
  ['Adet', 'Tek tasarım, tüm bitkiler', '14 ayrı kitapçık yerine tek kart: yüksek adet, düşük birim fiyat.'],
]
const sunum = `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Saye Plant · QR Bakım Kartı Sunumu</title>${FONTS}
<!-- kart.mjs ile üretilir; elle düzenlemeyin. -->
<style>${CARD_CSS}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: #FAF7EF; color: #20302A; font-family: var(--sans); -webkit-font-smoothing: antialiased; }
.wrap { max-width: 1080px; margin: 0 auto; padding: 0 28px; }
.eyebrow { font: 600 12px/1 var(--sans); letter-spacing: .24em; text-transform: uppercase; color: #3C7F55; display: flex; align-items: center; gap: 10px; }
.eyebrow::before { content: ""; width: 26px; height: 1.5px; background: currentColor; }
h2 { font: 600 40px/1.05 var(--serif); color: #173F28; margin-top: 12px; letter-spacing: -.01em; }
h2 em { font-style: italic; font-weight: 500; color: #3C7F55; }
section.s { padding: 80px 0; }
.hero { background: radial-gradient(120% 90% at 50% 30%, #3C7F55, #2E6B47 55%, #22553A); color: #FAF7EF; padding: 72px 0 90px; overflow: hidden; }
.hero .eyebrow { color: #D9BE84; justify-content: center; }
.hero > .wrap > h1 { font: 600 58px/1 var(--serif); text-align: center; margin-top: 16px; letter-spacing: -.015em; }
.hero > .wrap > h1 em { font-style: italic; font-weight: 500; color: #C7DEC0; }
.hero p.lead { text-align: center; max-width: 620px; margin: 18px auto 0; font-size: 17px; line-height: 1.6; color: rgba(250,247,239,.82); }
.stage { display: flex; justify-content: center; align-items: center; gap: 54px; margin-top: 56px; flex-wrap: wrap; }
.stage figure { display: flex; flex-direction: column; align-items: center; gap: 18px; }
.stage .holder { width: calc(106mm * .72); height: calc(156mm * .72); }
.stage .card { transform: scale(.72); transform-origin: 0 0; border-radius: 3mm; box-shadow: 0 30px 60px rgba(0,0,0,.35), 0 6px 14px rgba(0,0,0,.2); }
.stage figure:first-child .holder { transform: rotate(-3deg); }
.stage figure:last-child .holder { transform: rotate(2.5deg) translateY(14px); }
.stage figcaption { font: 600 12px/1 var(--sans); letter-spacing: .2em; text-transform: uppercase; color: #D9BE84; }
.why { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 36px; }
.why div { background: #E3EFDC; border-radius: 10px; padding: 26px 24px; }
.why b { display: block; font: 600 22px/1.1 var(--serif); color: #173F28; }
.why p { margin-top: 8px; font-size: 14.5px; line-height: 1.6; color: #4F6B5A; }
.flow { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0; margin-top: 40px; position: relative; }
.flow > div { text-align: center; padding: 0 22px; position: relative; }
.flow > div:not(:last-child)::after { content: ""; position: absolute; top: 34px; right: -12px; width: 24px; height: 2px; background: #9CC59A; }
.flow .ic { width: 68px; height: 68px; border-radius: 50%; background: #2E6B47; color: #FAF7EF; display: grid; place-items: center; margin: 0 auto; }
.flow .ic svg { width: 30px; height: 30px; }
.flow small { display: block; margin-top: 18px; font: 700 11px/1 var(--sans); letter-spacing: .2em; color: #A9864C; }
.flow b { display: block; margin-top: 8px; font: 600 24px/1.1 var(--serif); color: #173F28; }
.flow p { margin-top: 8px; font-size: 14.5px; line-height: 1.6; color: #4F6B5A; }
.flow .url { display: inline-block; margin-top: 30px; font: 600 14px/1 var(--sans); background: #E3EFDC; color: #22553A; padding: 10px 16px; border-radius: 30px; }
.green { background: #2E6B47; color: #FAF7EF; }
.green h2 { color: #FAF7EF; } .green h2 em { color: #C7DEC0; } .green .eyebrow { color: #D9BE84; }
table { width: 100%; border-collapse: collapse; margin-top: 34px; }
td { padding: 18px 0; border-top: 1px solid rgba(250,247,239,.18); vertical-align: top; font-size: 15px; line-height: 1.55; }
td:first-child { width: 150px; font: 700 11px/2 var(--sans); letter-spacing: .2em; text-transform: uppercase; color: #D9BE84; }
td:nth-child(2) { width: 300px; font: 600 21px/1.3 var(--serif); }
td:last-child { color: rgba(250,247,239,.78); }
.notes { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 36px; }
.notes div { border: 1px solid #C7DEC0; border-radius: 10px; padding: 24px; }
.notes b { font: 600 21px/1.2 var(--serif); color: #173F28; }
.notes p { margin-top: 8px; font-size: 14.5px; line-height: 1.6; color: #4F6B5A; }
footer { text-align: center; padding: 40px 0 60px; font: 600 11px/1 var(--sans); letter-spacing: .22em; text-transform: uppercase; color: #4F6B5A; }
@media (max-width: 820px) { .why, .flow, .notes { grid-template-columns: 1fr; gap: 28px; } .flow > div::after { display: none; } .hero > .wrap > h1 { font-size: 40px; } td:nth-child(2) { width: auto; } }
</style></head><body>${DEFS}

<header class="hero">
  <div class="wrap">
    <div class="eyebrow">Saye Plant · Sunum</div>
    <h1>QR bakım kartı: <em>tek kart, her bitki</em></h1>
    <p class="lead">Her bitkiye ayrı kitapçık basmak yerine, kutuya iki yüzlü tek bir kart koyuyoruz. QR kod müşteriyi sitemizdeki Bakım Kütüphanesi’ne götürüyor; bilgi hep güncel, baskı maliyeti en düşük.</p>
    <div class="stage">
      <figure><div class="holder">${FRONT}</div><figcaption>Ön yüz</figcaption></figure>
      <figure><div class="holder">${BACK}</div><figcaption>Arka yüz</figcaption></figure>
    </div>
  </div>
</header>

<section class="s"><div class="wrap">
  <div class="eyebrow">Neden bu kart</div>
  <h2>Daha az baskı, <em>daha çok bilgi</em></h2>
  <div class="why">
    <div><b>Maliyet</b><p>14 ayrı kitapçık yerine tek tasarım. Yüksek adette basılır, birim fiyatı düşer; stokta hangi kitapçık hangi bitkiye diye uğraşılmaz.</p></div>
    <div><b>Hep güncel</b><p>Bakım bilgisini sitede düzelttiğimiz anda müşterinin elindeki kart da güncellenmiş olur. Basılı metin eskimez.</p></div>
    <div><b>Daha zengin içerik</b><p>Sitede fotoğraf, oda çizimi, beslenme planı ve sorun giderme sınırsız yer bulur; A6 sayfaya sığdırma derdi yok.</p></div>
  </div>
</div></section>

<section class="s" style="padding-top:0"><div class="wrap">
  <div class="eyebrow">Nasıl çalışır</div>
  <h2>Kutudan rehbere <em>üç adım</em></h2>
  <div class="flow">${steps.map(([t, p, ic], i) => `<div><div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${ic}</svg></div><small>0${i + 1}</small><b>${t}</b><p>${p}</p></div>`).join('')}</div>
  <div style="text-align:center;margin-top:18px"><span class="url">QR → ${qr.url.replace('https://', '')} → Bakım Kütüphanesi</span></div>
</div></section>

<section class="s green"><div class="wrap">
  <div class="eyebrow">Matbaa için</div>
  <h2>Baskı <em>özellikleri</em></h2>
  <table>${specs.map(([a, b, c]) => `<tr><td>${a}</td><td>${b}</td><td>${c}</td></tr>`).join('')}</table>
</div></section>

<section class="s"><div class="wrap">
  <div class="eyebrow">Baskıdan önce</div>
  <h2>Bilmeniz <em>gerekenler</em></h2>
  <div class="notes">
    <div><b>QR kalıcı adresinizde</b><p>Kod <strong>${qr.url.replace('https://', '')}</strong> adresini açıyor, bu adres de Bakım Kütüphanesi’ne yönleniyor. sayeplant.com alan adı sizde kaldığı sürece basılan kartlar çalışır; alan adının yıllık yenilemesini kaçırmayın.</p></div>
    <div><b>Yön değiştirmek için yeniden baskı yok</b><p>QR’ın açacağı sayfayı değiştirmek istersek (ör. kampanya ya da yeni rehber sayfası) kartı yeniden bastırmadan sitedeki tek satırlık yönlendirmeyi değiştiririz.</p></div>
    <div><b>Deneme baskısı</b><p>Seri baskıdan önce bir iki adet basıp QR’ı farklı telefonlarla, loş ışıkta da okutun. Kod en yüksek hata düzeltme seviyesinde (H) üretildi; ortadaki logo okumayı etkilemez.</p></div>
    <div><b>QR okutmayanlar için</b><p>Kartın altında WhatsApp numarası ve kısa site adresi de yazılı; müşteri kamerasız da ulaşabilir.</p></div>
  </div>
</div></section>

<footer>Saye Plant · Özenle seçildi, özenle paketlendi</footer>
</body></html>`

// Zarf (zarf.mjs) kartın yüzlerini içe aktarır; o zaman dosya yazılmasın.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
writeFileSync(join(DIR, 'baski.html'), print)
writeFileSync(join(DIR, 'sunum.html'), sunum)
console.log('baski.html ve sunum.html yazıldı')

if (process.argv.includes('--pdf')) {
  const edge = findEdge()
  const file = join(DIR, 'kart-baski.pdf')
  rmSync(file, { force: true })
  spawnSync(edge, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--user-data-dir=${join(tmpdir(), 'saye-qr-kart')}`,
    '--virtual-time-budget=8000', `--print-to-pdf=${file}`, pathToFileURL(join(DIR, 'baski.html')).href], { stdio: 'ignore' })
  let last = -1
  for (let i = 0; i < 80; i++) {
    const size = existsSync(file) ? statSync(file).size : 0
    if (size > 0 && size === last) break
    last = size
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500)
  }
  console.log(`${last > 0 ? '✓' : '✗'} kart-baski.pdf`)
}
}
