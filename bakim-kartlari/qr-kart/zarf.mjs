// Saye Plant QR kart zarfı: C6 (114 × 162 mm), kapağı kısa kenarda, dik cep zarf.
//   node bakim-kartlari/qr-kart/zarf.mjs        → zarf-acilim.html (matbaa), zarf-onizleme.html ve zarf-animasyon.html (açılış animasyonu)
//   node bakim-kartlari/qr-kart/zarf.mjs --pdf  → ayrıca zarf-baski.pdf
// Açılım tek yüze basılır (dış yüz). Kapaklar arkaya katlanınca üst ve alt kapaktaki çizimler 180° döner;
// bu yüzden o çizimler açılımda ters çizilmiştir. Yan kapaklar katlanınca yönü değişmez.

import { writeFileSync, existsSync, rmSync, statSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { tmpdir } from 'node:os'
import { DEFS, findEdge } from '../build.mjs'
import { FRONT, BACK, CARD_CSS } from './kart.mjs'

const DIR = dirname(fileURLToPath(import.meta.url))
const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />'

// ---------------------------------------------------------------- Ölçüler (mm)
const W = 114, H = 162          // zarfın gövdesi (C6, dik)
const S = 24                    // yan kapaklar
const T = 56                    // üst kapak (kapanan, sivri)
const U = 120                   // alt kapak (yan kapakların üstüne yapışır, üst kapak bunun üstüne kapanır)
const B = 3                     // taşma payı
const FW = S + W + S, FH = T + H + U   // açılımın kesim ölçüsü: 162 × 338
const cx = S + W / 2

// Kesim çizgisi: gövde ve dört kapak tek bir dış hat.
const CUT = [
  `M${S} ${T}`,
  `C${S + 4} ${T - 30} ${cx - 24} 1 ${cx} 0`,                  // üst kapak, yuvarlak sivri uç
  `C${cx + 24} 1 ${S + W - 4} ${T - 30} ${S + W} ${T}`,
  `L${FW - 3} ${T + 16}Q${FW} ${T + 18} ${FW} ${T + 22}`,        // sağ kapak
  `L${FW} ${T + H - 22}Q${FW} ${T + H - 18} ${FW - 3} ${T + H - 16}`,
  `L${S + W} ${T + H}`,
  `L${S + W - 8} ${FH - 10}Q${S + W - 10} ${FH} ${S + W - 20} ${FH}`, // alt kapak
  `L${S + 20} ${FH}Q${S + 10} ${FH} ${S + 8} ${FH - 10}`,
  `L${S} ${T + H}`,
  `L3 ${T + H - 16}Q0 ${T + H - 18} 0 ${T + H - 22}`,            // sol kapak
  `L0 ${T + 22}Q0 ${T + 18} 3 ${T + 16}Z`,
].join('')
const FOLDS = `M${S} ${T}H${S + W}M${S} ${T + H}H${S + W}M${S} ${T}V${T + H}M${S + W} ${T}V${T + H}`

// Kapak bölgeleri (önizlemede katlanmış hâli çizmek için).
const CLIP = {
  body: `M${S} ${T}h${W}v${H}h${-W}Z`,
  top: `M${S} ${T}C${S + 4} ${T - 30} ${cx - 24} 1 ${cx} 0C${cx + 24} 1 ${S + W - 4} ${T - 30} ${S + W} ${T}Z`,
  bottom: `M${S + W} ${T + H}L${S + W - 8} ${FH - 10}Q${S + W - 10} ${FH} ${S + W - 20} ${FH}L${S + 20} ${FH}Q${S + 10} ${FH} ${S + 8} ${FH - 10}L${S} ${T + H}Z`,
  left: `M${S} ${T + H}L3 ${T + H - 16}Q0 ${T + H - 18} 0 ${T + H - 22}L0 ${T + 22}Q0 ${T + 18} 3 ${T + 16}L${S} ${T}Z`,
  right: `M${S + W} ${T}L${FW - 3} ${T + 16}Q${FW} ${T + 18} ${FW} ${T + 22}L${FW} ${T + H - 22}Q${FW} ${T + H - 18} ${FW - 3} ${T + H - 16}L${S + W} ${T + H}Z`,
}

// ---------------------------------------------------------------- Desen ve süslemeler
// Ton ton yaprak deseni: sabit konumlar, her baskıda aynı.
function pattern() {
  const out = []
  let k = 7
  const rnd = () => ((k = (k * 9301 + 49297) % 233280) / 233280)
  for (let y = -10; y < FH + 20; y += 34) {
    for (let x = -8 + ((y / 34) % 2) * 20; x < FW + 20; x += 40) {
      const r = Math.round(rnd() * 360), s = (.18 + rnd() * .08).toFixed(3)
      out.push(`<use href="#leaf" transform="translate(${(x + rnd() * 10).toFixed(1)} ${(y + rnd() * 10).toFixed(1)}) rotate(${r}) scale(${s})" fill="#3C7F55" opacity=".55"/>`)
    }
  }
  return out.join('')
}

// Kapağı kapatan mühür: yonca ve çevresinde yazı.
const seal = (x, y) => `<g transform="translate(${x} ${y}) rotate(180)">
    <circle r="11.5" fill="#D9BE84"/>
    <circle r="10.2" fill="none" stroke="#173F28" stroke-width=".25" opacity=".6"/>
    <circle r="6.2" fill="#173F28"/>
    <g transform="translate(0 -.9) scale(.115)" style="color:#D9BE84"><use href="#clover"/></g>
    <path id="sealtext" d="M0 8.1A8.1 8.1 0 1 1 0 -8.1A8.1 8.1 0 1 1 0 8.1" fill="none"/>
    <text font-family="DM Sans, sans-serif" font-size="1.9" font-weight="700" letter-spacing=".42" fill="#173F28"><textPath href="#sealtext" startOffset="0">ÖZENLE SEÇİLDİ · ÖZENLE PAKETLENDİ ·</textPath></text>
  </g>`

// Zarfın ön yüzü (gövde): logo ve karşılama.
const frontFace = `<g>
    <rect x="${S + 7}" y="${T + 7}" width="${W - 14}" height="${H - 14}" rx="2.5" fill="none" stroke="#D9BE84" stroke-opacity=".65" stroke-width=".35"/>
    <rect x="${S + 9}" y="${T + 9}" width="${W - 18}" height="${H - 18}" rx="1.8" fill="none" stroke="#D9BE84" stroke-opacity=".25" stroke-width=".25"/>
    <g transform="translate(${cx} ${T + 52}) scale(.36)" style="color:#FAF7EF"><use href="#clover"/></g>
    <text x="${cx}" y="${T + 87}" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-weight="700" font-size="11" letter-spacing="1.6" fill="#FAF7EF">SAYE PLANT</text>
    <g stroke="#D9BE84" stroke-width=".35"><path d="M${cx - 22} ${T + 95}h16M${cx + 6} ${T + 95}h16"/></g>
    <circle cx="${cx}" cy="${T + 95}" r="1.1" fill="#D9BE84"/>
    <text x="${cx}" y="${T + 105}" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-style="italic" font-weight="500" font-size="7.4" fill="#C7DEC0">Yeni yeşil dostunuz için</text>
    <text x="${cx}" y="${T + H - 17}" text-anchor="middle" font-family="DM Sans, sans-serif" font-weight="600" font-size="2.5" letter-spacing=".9" fill="#D9BE84">BAKIM REHBERİNİZ İÇERİDE</text>
  </g>`

// Alt kapak: katlanınca zarfın arkasında, alt kenarın hemen üstünde okunur (180° ters çizilir).
const bottomText = `<g transform="translate(${cx} ${T + H + 13}) rotate(180)">
    <text text-anchor="middle" font-family="DM Sans, sans-serif" font-weight="600" font-size="2.3" letter-spacing=".8" fill="#FAF7EF" fill-opacity=".7">SAYE PLANT · BİTKİ BAKIM KARTI</text>
  </g>`

// Tüm açılım çizimi (kesim çizgisinin 3 mm dışına taşar).
const ART = `<g id="art">
    <rect x="${-B}" y="${-B}" width="${FW + 2 * B}" height="${FH + 2 * B}" fill="#2E6B47"/>
    <rect x="${S}" y="${T}" width="${W}" height="${H}" fill="url(#bodyglow)"/>
    ${pattern()}
    <rect x="${S + 16}" y="${T + 24}" width="${W - 32}" height="${H - 48}" rx="30" fill="#2E6B47" opacity=".55" filter="url(#soft)"/>
    ${frontFace}
    ${seal(cx, 17)}
    ${bottomText}
  </g>`

const ART_DEFS = `<defs>
    <radialGradient id="bodyglow" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#3C7F55"/><stop offset=".6" stop-color="#2E6B47"/><stop offset="1" stop-color="#22553A"/></radialGradient>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>
    ${Object.entries(CLIP).map(([k, d]) => `<clipPath id="c-${k}"><path d="${d}"/></clipPath>`).join('')}
    ${ART}
  </defs>`

// ---------------------------------------------------------------- Matbaa dosyası
const sheet = (withLines) => `<section class="sheet">
  <svg viewBox="${-B} ${-B} ${FW + 2 * B} ${FH + 2 * B}" width="${FW + 2 * B}mm" height="${FH + 2 * B}mm">
    ${ART_DEFS}
    <use href="#art"/>
    ${withLines ? `<path d="${CUT}" fill="none" stroke="#E4007C" stroke-width=".3"/>
    <path d="${FOLDS}" fill="none" stroke="#00A0E3" stroke-width=".3" stroke-dasharray="2 1.2"/>
    <g font-family="DM Sans, sans-serif" font-size="2.6" font-weight="600">
      <text x="${S + 3}" y="${T + H + 30}" fill="#E4007C">— KESİM</text>
      <text x="${S + 3}" y="${T + H + 34}" fill="#00A0E3">- - KATLAMA</text>
      <text x="${S + 3}" y="${T + H + 38}" fill="#FAF7EF">C6 · 114 × 162 mm · açılım ${FW} × ${FH} mm + 3 mm taşma</text>
    </g>` : ''}
  </svg>
</section>`

const acilim = `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8" /><title>Saye Plant QR Kart Zarfı · Açılım</title>${FONTS}
<!-- zarf.mjs ile üretilir. Sayfa 1: baskı çizimi (çizgisiz). Sayfa 2: aynı çizim üstünde kesim (magenta) ve katlama (mavi) çizgileri. -->
<style>* { margin: 0; padding: 0; } body { background: #CFD8CB; display: flex; gap: 10mm; padding: 10mm; justify-content: center; align-items: flex-start; }
.sheet svg { display: block; } @page { size: ${FW + 2 * B}mm ${FH + 2 * B}mm; margin: 0; }
@media print { body { display: block; padding: 0; background: none; } .sheet { break-after: page; } }</style>
</head><body>${DEFS}${sheet(false)}${sheet(true)}</body></html>`

// ---------------------------------------------------------------- Önizleme
// Katlanmış zarf: önden gövde; arkadan yan kapaklar, alt kapak ve en üstte üst kapak.
// Arkadan bakınca üst/alt kapaklar 180° döner (X = W − x, Y = −y ya da 2H − y), yan kapaklar yan değiştirir.
const flap = (k, tf) => `<g transform="${tf} translate(${-S} ${-T})"><g clip-path="url(#c-${k})"><use href="#art"/></g></g>`
const envFront = `<svg class="env" viewBox="0 0 ${W} ${H}" role="img" aria-label="Zarfın ön yüzü">${ART_DEFS}${flap('body', '')}</svg>`
const envBack = `<svg class="env" viewBox="0 0 ${W} ${H}" role="img" aria-label="Zarfın arka yüzü">${ART_DEFS}
  <defs><filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy=".8" stdDeviation="1.2" flood-opacity=".35"/></filter></defs>
  <rect width="${W}" height="${H}" fill="#24553A"/>
  ${flap('left', `translate(${W} 0)`)}
  ${flap('right', `translate(${-W} 0)`)}
  <g filter="url(#sh)">${flap('bottom', `translate(${W} ${2 * H}) scale(-1 -1)`)}</g>
  <g filter="url(#sh)">${flap('top', `translate(${W} 0) scale(-1 -1)`)}</g>
</svg>`
const envFlat = `<svg class="flat" viewBox="${-B} ${-B} ${FW + 2 * B} ${FH + 2 * B}" role="img" aria-label="Zarf açılımı">${ART_DEFS}<use href="#art"/>
  <path d="${CUT}" fill="none" stroke="#E4007C" stroke-width=".5"/><path d="${FOLDS}" fill="none" stroke="#00A0E3" stroke-width=".5" stroke-dasharray="2 1.2"/></svg>`

const onizleme = `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Saye Plant · QR Kart Zarfı</title>${FONTS}
<!-- zarf.mjs ile üretilir; elle düzenlemeyin. -->
<style>${CARD_CSS}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: #FAF7EF; color: #20302A; font-family: var(--sans); -webkit-font-smoothing: antialiased; }
.wrap { max-width: 1120px; margin: 0 auto; padding: 0 28px; }
.eyebrow { font: 600 12px/1 var(--sans); letter-spacing: .24em; text-transform: uppercase; color: #D9BE84; display: flex; align-items: center; justify-content: center; gap: 10px; }
.eyebrow::before, .eyebrow::after { content: ""; width: 26px; height: 1.5px; background: currentColor; }
.hero { background: radial-gradient(120% 90% at 50% 25%, #3C7F55, #2E6B47 55%, #22553A); color: #FAF7EF; padding: 70px 0 100px; overflow: hidden; }
.hero > .wrap > h1 { font: 600 54px/1.02 var(--serif); text-align: center; margin-top: 16px; }
.hero > .wrap > h1 em { font-style: italic; font-weight: 500; color: #C7DEC0; }
.hero p.lead { text-align: center; max-width: 600px; margin: 16px auto 0; font-size: 17px; line-height: 1.6; color: rgba(250,247,239,.82); }
.stage { display: flex; justify-content: center; align-items: flex-end; gap: 46px; margin-top: 60px; flex-wrap: wrap; }
.stage figure { display: flex; flex-direction: column; align-items: center; gap: 18px; }
.stage figcaption { font: 600 12px/1 var(--sans); letter-spacing: .2em; text-transform: uppercase; color: #D9BE84; }
.env { width: 300px; height: auto; display: block; border-radius: 4px; box-shadow: 0 30px 60px rgba(0,0,0,.35), 0 6px 14px rgba(0,0,0,.2); }
.tilt-l { transform: rotate(-3deg); } .tilt-r { transform: rotate(3deg); }
.combo { position: relative; width: 300px; height: 626px; }
.combo .env { position: absolute; left: 0; bottom: 0; }
.combo .holder { position: absolute; left: 40px; top: 0; width: calc(106mm * .55); height: calc(156mm * .55); transform: rotate(-3deg); }
.combo .card { transform: scale(.55); transform-origin: 0 0; border-radius: 3mm; box-shadow: 0 16px 34px rgba(0,0,0,.3); }
section.s { padding: 80px 0; }
h2 { font: 600 40px/1.05 var(--serif); color: #173F28; letter-spacing: -.01em; }
h2 em { font-style: italic; font-weight: 500; color: #3C7F55; }
.s .eyebrow { color: #3C7F55; justify-content: flex-start; } .s .eyebrow::after { display: none; }
.grid2 { display: grid; grid-template-columns: 360px 1fr; gap: 56px; align-items: start; margin-top: 12px; }
.flat { width: 100%; height: auto; display: block; background: #fff; border-radius: 8px; box-shadow: 0 10px 30px rgba(23,63,40,.15); }
table { width: 100%; border-collapse: collapse; margin-top: 26px; }
td { padding: 15px 0; border-top: 1px solid #C7DEC0; vertical-align: top; font-size: 15px; line-height: 1.55; color: #4F6B5A; }
td:first-child { width: 120px; font: 700 11px/2 var(--sans); letter-spacing: .2em; text-transform: uppercase; color: #A9864C; }
td:nth-child(2) { width: 230px; font: 600 20px/1.3 var(--serif); color: #173F28; }
.key { display: flex; gap: 22px; margin-top: 16px; font-size: 13px; color: #4F6B5A; }
.key span::before { content: ""; display: inline-block; width: 22px; height: 0; border-top: 2px solid #E4007C; vertical-align: middle; margin-right: 8px; }
.key span.f::before { border-top: 2px dashed #00A0E3; }
footer { text-align: center; padding: 30px 0 60px; font: 600 11px/1 var(--sans); letter-spacing: .22em; text-transform: uppercase; color: #4F6B5A; }
@media (max-width: 860px) { .grid2 { grid-template-columns: 1fr; } .hero > .wrap > h1 { font-size: 38px; } td:nth-child(2) { width: auto; } }
</style></head><body>${DEFS}
<header class="hero"><div class="wrap">
  <div class="eyebrow">Saye Plant · Zarf</div>
  <h1>Kartımızın <em>yeşil zarfı</em></h1>
  <p class="lead">QR bakım kartı, kutunun içinde koyu yeşil, yaprak desenli bir zarfla müşteriyi karşılar. Zarf, altın mühürlü kapağıyla bir hediye gibi açılır.</p>
  <div class="stage">
    <figure><div class="tilt-l">${envFront}</div><figcaption>Ön yüz</figcaption></figure>
    <figure><div class="combo"><div class="holder">${FRONT}</div>${envFront}</div><figcaption>Kart zarfından çıkarken</figcaption></figure>
    <figure><div class="tilt-r">${envBack}</div><figcaption>Arka yüz, mühürlü kapak</figcaption></figure>
  </div>
</div></header>

<section class="s"><div class="wrap">
  <div class="grid2">
    <div>${envFlat}<div class="key"><span>Kesim</span><span class="f">Katlama</span></div></div>
    <div>
      <div class="eyebrow">Matbaa için</div>
      <h2>Zarf <em>açılımı</em></h2>
      <table>
        <tr><td>Ölçü</td><td>C6 · 114 × 162 mm</td><td>Standart zarf ölçüsü. 100 × 150 mm kart her yönden rahatça girer.</td></tr>
        <tr><td>Biçim</td><td>Dik cep zarf</td><td>Kapak kısa kenarda: kart dik durur, ön yüzü doğru yönde çıkar.</td></tr>
        <tr><td>Açılım</td><td>${FW} × ${FH} mm</td><td>Her kenarda 3 mm taşma payı. SRA3 tabakaya ikişer adet yerleşir.</td></tr>
        <tr><td>Kâğıt</td><td>120–150 g kraft ya da 1. hamur</td><td>Koyu yeşil zemin her ikisinde de güzel durur; 150 g daha dolgun hissettirir.</td></tr>
        <tr><td>Baskı</td><td>Tek yüz, 4 renk</td><td>Yalnızca dış yüz basılır. İç yüz düz kalır.</td></tr>
        <tr><td>Kapama</td><td>Mühür ya da silikonlu bant</td><td>Altın mühür basılı; gerçek bir altın sticker ya da mühür mumu ile daha da şık olur.</td></tr>
      </table>
      <p style="margin-top:22px;font-size:14px;line-height:1.6;color:#4F6B5A">Matbaa dosyası <b>zarf-baski.pdf</b>: 1. sayfa baskı çizimi, 2. sayfa aynı çizim üstünde kesim ve katlama çizgileri. Üst ve alt kapaktaki yazılar açılımda bilerek ters duruyor; kapaklar katlanınca düz okunur.</p>
    </div>
  </div>
</div></section>
<footer>Saye Plant · Özenle seçildi, özenle paketlendi</footer>
</body></html>`

// ---------------------------------------------------------------- Açılış animasyonu
// Zarf önden gelir, çevrilir, mühürlü kapak açılır, kart çıkar, çevrilir ve QR okutulur. Döngüyle tekrar eder.
// Animasyonlar JavaScript (Web Animations) ile oynar; telefonda da aynı şekilde çalışır.
const PAPER = '#ECE5D3'
const animasyon = `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Saye Plant · Zarf açılışı</title>${FONTS}
<!-- zarf.mjs ile üretilir; elle düzenlemeyin. -->
<style>${CARD_CSS}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { height: 100%; }
body { background: radial-gradient(110% 80% at 50% 35%, #3C7F55, #2E6B47 50%, #173F28); color: #FAF7EF; font-family: var(--sans);
  display: flex; flex-direction: column; align-items: center; overflow: hidden; -webkit-font-smoothing: antialiased; }
.top { padding-top: 22px; text-align: center; }
.eyebrow { font: 600 11px/1 var(--sans); letter-spacing: .26em; text-transform: uppercase; color: #D9BE84; display: inline-flex; align-items: center; gap: 10px; }
.eyebrow::before, .eyebrow::after { content: ""; width: 22px; height: 1.5px; background: currentColor; }
.view { flex: 1; width: 100%; position: relative; min-height: 0; }
.stage { position: absolute; left: 50%; top: 50%; width: 160mm; height: 245mm; transform-origin: 0 0; }
.envelope { position: absolute; left: 23mm; top: 100mm; width: ${W}mm; height: ${H}mm; }
.envelope > * { position: absolute; left: 0; top: 0; }
.inside { width: ${W}mm; height: ${H}mm; z-index: 0; }
.cwrap { left: 7mm !important; top: 6mm !important; width: 100mm; height: 150mm; overflow: hidden; border-radius: 1.6mm; z-index: 2;
  box-shadow: 0 1mm 3mm rgba(0,0,0,.25); }
.cwrap .card { position: absolute; left: -3mm; top: -3mm; }
.pocket { width: ${W}mm; height: ${H}mm; z-index: 3; filter: drop-shadow(0 .5mm .8mm rgba(0,0,0,.28)); }
.flap { width: ${W}mm; height: ${T}mm; z-index: 4; transform-origin: 50% 0; filter: drop-shadow(0 .6mm 1mm rgba(0,0,0,.3)); }
.flap svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.face { width: ${W}mm; height: ${H}mm; z-index: 5; filter: drop-shadow(0 3mm 5mm rgba(0,0,0,.35)); }
.face svg { width: 100%; height: 100%; display: block; }
.beam { position: absolute; left: -2mm; right: -2mm; height: 2.4mm; top: 0; opacity: 0; pointer-events: none;
  background: linear-gradient(180deg, transparent, rgba(87,214,140,.55) 45%, rgba(190,255,215,.95) 50%, rgba(87,214,140,.55) 55%, transparent);
  box-shadow: 0 0 4mm rgba(87,214,140,.6); }
.pill { position: absolute; left: 50%; top: 217mm; transform: translateX(-50%); opacity: 0; white-space: nowrap;
  background: #FAF7EF; color: #173F28; font: 600 5.2mm/1 var(--sans); padding: 4mm 7mm; border-radius: 10mm; display: flex; align-items: center; gap: 3mm;
  box-shadow: 0 2mm 6mm rgba(0,0,0,.25); }
.pill b { width: 7mm; height: 7mm; border-radius: 50%; background: #2E6B47; color: #FAF7EF; display: grid; place-items: center; font-size: 4.4mm; }
.cap { height: 92px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 0 20px; text-align: center; }
.cap small { font: 700 11px/1 var(--sans); letter-spacing: .24em; color: #D9BE84; }
.cap p { font: 600 clamp(20px, 4.6vw, 28px)/1.15 var(--serif); }
.dots { display: flex; gap: 7px; }
.dots i { width: 7px; height: 7px; border-radius: 50%; background: rgba(250,247,239,.25); transition: background .3s, transform .3s; }
.dots i.on { background: #D9BE84; transform: scale(1.25); }
.ctrl { display: flex; gap: 10px; padding: 6px 0 22px; }
.video .ctrl { display: none; } .video .cap { height: 120px; margin-bottom: 26px; } .video .dots i { transition: none; }
.ctrl button { font: 600 13px/1 var(--sans); letter-spacing: .04em; color: #FAF7EF; background: rgba(250,247,239,.1); border: 1px solid rgba(250,247,239,.3);
  padding: 11px 18px; border-radius: 30px; cursor: pointer; }
.ctrl button:hover { background: rgba(250,247,239,.2); }
</style></head><body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">${ART_DEFS}</svg>${DEFS}
<div class="top"><div class="eyebrow">Saye Plant · Kutu açılışı</div></div>
<div class="view"><div class="stage" id="stage">
  <div class="envelope" id="env">
    <svg class="inside" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="pap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFC6AF"/><stop offset=".4" stop-color="${PAPER}"/></linearGradient></defs><rect width="${W}" height="${H}" rx="1" fill="url(#pap)"/></svg>
    <div class="cwrap" id="card"><div id="cb">${BACK}</div><div id="cf" style="display:none">${FRONT}</div></div>
    <svg class="pocket" viewBox="0 0 ${W} ${H}">${flap('left', `translate(${W} 0)`)}${flap('right', `translate(${-W} 0)`)}${flap('bottom', `translate(${W} ${2 * H}) scale(-1 -1)`)}</svg>
    <div class="flap" id="flap">
      <svg id="fo" viewBox="0 0 ${W} ${T}">${flap('top', `translate(${W} 0) scale(-1 -1)`)}</svg>
      <svg id="fi" viewBox="0 0 ${W} ${T}" style="display:none"><g transform="translate(${W} 0) scale(-1 -1) translate(${-S} ${-T})"><path d="${CLIP.top}" fill="${PAPER}"/></g></svg>
    </div>
    <div class="face" id="face">${envFront}</div>
  </div>
  <div class="pill" id="pill"><b>✓</b>Bakım Kütüphanesi açıldı · bitkinizi seçin</div>
</div></div>
<div class="cap"><small id="num">01</small><p id="txt">&nbsp;</p><div class="dots" id="dots"></div></div>
<div class="ctrl"><button id="replay">↺ Baştan oynat</button><button id="pause">❚❚ Duraklat</button></div>
<script>
const $ = (id) => document.getElementById(id)
const stage = $('stage'), env = $('env'), card = $('card'), flap = $('flap'), face = $('face'), pill = $('pill')
const layers = [env.querySelector('.inside'), env.querySelector('.pocket'), flap]
const STEPS = ['Kutuyu açtınız; bitkinizin yanında sizi bir zarf bekliyor', 'Zarfı çevirin', 'Altın mühürlü kapağı açın',
  'Bakım kartınızı çıkarın', 'Kartı çevirin: QR kod ön yüzde', 'Kameranızla okutun; aradığınız her şey burada']
$('dots').innerHTML = STEPS.map(() => '<i></i>').join('')

function fit() {
  const v = document.querySelector('.view').getBoundingClientRect()
  const mm = 96 / 25.4, s = Math.min(v.height / (250 * mm), v.width / (170 * mm))
  stage.style.transform = 'scale(' + s + ') translate(-50%, -50%)'
}
addEventListener('resize', fit); fit()

const EASE = 'cubic-bezier(.45,0,.2,1)'
// ?video: MP4 kaydı için zaman elle ilerletilir (window.__tick(ms)); her kare tam zamanında çekilir. Düğmeler gizlenir, döngü yok.
const VIDEO = /[?&]video/.test(location.search)
let vnow = 0
const reg = []
const later = (a, total) => new Promise((res) => reg.push({ a, s: vnow, total, res }))
window.__tick = (ms) => {
  vnow += ms
  for (const r of [...reg]) {
    const t = vnow - r.s
    if (r.a) r.a.currentTime = Math.min(t, r.total)
    if (t >= r.total) { reg.splice(reg.indexOf(r), 1); r.res() }
  }
}
if (VIDEO) document.body.classList.add('video')
const A = (el, kf, d, e = EASE, extra = {}) => {
  const a = el.animate(kf, { duration: d, easing: e, fill: 'forwards', ...extra })
  if (!VIDEO) return a.finished
  a.pause(); a.currentTime = 0
  return later(a, d * (extra.iterations || 1))
}
const ticker = document.createElement('i')
const wait = (ms) => VIDEO ? later(null, ms) : ticker.animate([{ opacity: 1 }, { opacity: 1 }], { duration: ms }).finished
async function cap(i) {
  await A($('txt'), [{ opacity: 1 }, { opacity: 0 }], 200)
  $('num').textContent = '0' + (i + 1); $('txt').textContent = STEPS[i]
  ;[...$('dots').children].forEach((d, k) => d.classList.toggle('on', k === i))
  A($('txt'), [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], 380)
}

function reset() {
  document.getAnimations().forEach((a) => a.cancel())
  face.style.display = ''; $('fo').style.display = ''; $('fi').style.display = 'none'
  $('cb').style.display = ''; $('cf').style.display = 'none'
  flap.style.zIndex = 4; card.style.zIndex = 2
  paused = false; $('pause').textContent = '❚❚ Duraklat'
}

const UP = 'translateY(-38mm)'
const PERS = 'perspective(150mm) '
let paused = false, held = []
async function play() {
  reset()
  try {
    cap(0).catch(() => {})
    await A(env, [{ transform: UP + ' translateY(30mm) scale(.9)', opacity: 0 }, { transform: UP, opacity: 1 }], 1100)
    await wait(1700)
    cap(1).catch(() => {})
    await A(env, [{ transform: UP + ' rotate(0) scaleX(1)' }, { transform: UP + ' rotate(-4deg) scaleX(0)' }], 420, 'ease-in')
    face.style.display = 'none'
    await A(env, [{ transform: UP + ' rotate(4deg) scaleX(0)' }, { transform: UP + ' rotate(0) scaleX(1)' }], 460, 'ease-out')
    await wait(1100)
    cap(2).catch(() => {})
    await A(env, [{ transform: UP }, { transform: 'none' }], 800)
    await A(flap, [{ transform: PERS + 'rotateX(0deg)' }, { transform: PERS + 'rotateX(-90deg)' }], 650, 'ease-in')
    $('fo').style.display = 'none'; $('fi').style.display = ''; flap.style.zIndex = 1
    await A(flap, [{ transform: PERS + 'rotateX(-90deg)' }, { transform: PERS + 'rotateX(-180deg)' }], 650, 'cubic-bezier(.2,.7,.3,1)')
    await wait(600)
    cap(3).catch(() => {})
    await A(card, [{ transform: 'translateY(0)' }, { transform: 'translateY(-108mm)' }], 1700)
    card.style.zIndex = 6
    layers.forEach((l) => A(l, [{ translate: '0 0', opacity: 1 }, { translate: '0 70mm', opacity: 0 }], 1000))
    await A(card, [{ transform: 'translateY(-108mm)' }, { transform: 'translateY(-63mm) scale(1.22)' }], 1200)
    await wait(500)
    cap(4).catch(() => {})
    const at = 'translateY(-63mm) '
    await A(card, [{ transform: at + 'scale(1.22)' }, { transform: at + 'scale(0, 1.22)' }], 380, 'ease-in')
    $('cb').style.display = 'none'; $('cf').style.display = ''
    await A(card, [{ transform: at + 'scale(0, 1.22)' }, { transform: at + 'scale(1.22)' }], 420, 'ease-out')
    await wait(1300)
    cap(5).catch(() => {})
    const panel = card.querySelector('#cf .panel')
    panel.style.position = 'relative'
    let beam = panel.querySelector('.beam')
    if (!beam) { beam = document.createElement('div'); beam.className = 'beam'; panel.appendChild(beam) }
    await A(beam, [{ top: '0%', opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .9 }, { top: '100%', opacity: 0 }], 1300, 'ease-in-out', { iterations: 2 })
    A(panel, [{ boxShadow: '0 0 0 0 rgba(217,190,132,.9)' }, { boxShadow: '0 0 0 4mm rgba(217,190,132,0)' }], 900, 'ease-out')
    await A(pill, [{ opacity: 0, transform: 'translateX(-50%) translateY(6mm)' }, { opacity: 1, transform: 'translateX(-50%)' }], 600)
    await wait(3500)
    if (VIDEO) { window.__done = true; return }
    await Promise.all([A(card, [{ opacity: 1 }, { opacity: 0 }], 700), A(pill, [{ opacity: 1 }, { opacity: 0 }], 700)])
    play()
  } catch (e) { /* baştan oynatıldı */ }
}
$('replay').onclick = () => play()
$('pause').onclick = () => {
  paused = !paused
  if (paused) { held = document.getAnimations().filter((a) => a.playState === 'running'); held.forEach((a) => a.pause()) }
  else held.forEach((a) => a.play())
  $('pause').textContent = paused ? '▶ Devam et' : '❚❚ Duraklat'
}
if (VIDEO) window.__play = play; else play()
</script>
</body></html>`
writeFileSync(join(DIR, 'zarf-animasyon.html'), animasyon)

writeFileSync(join(DIR, 'zarf-acilim.html'), acilim)
writeFileSync(join(DIR, 'zarf-onizleme.html'), onizleme)
console.log('zarf-acilim.html, zarf-onizleme.html ve zarf-animasyon.html yazıldı')

if (process.argv.includes('--pdf')) {
  const file = join(DIR, 'zarf-baski.pdf')
  rmSync(file, { force: true })
  spawnSync(findEdge(), ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--user-data-dir=${join(tmpdir(), 'saye-zarf')}`,
    '--virtual-time-budget=8000', `--print-to-pdf=${file}`, pathToFileURL(join(DIR, 'zarf-acilim.html')).href], { stdio: 'ignore' })
  let last = -1
  for (let i = 0; i < 80; i++) {
    const size = existsSync(file) ? statSync(file).size : 0
    if (size > 0 && size === last) break
    last = size
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500)
  }
  console.log(`${last > 0 ? '✓' : '✗'} zarf-baski.pdf`)
}
