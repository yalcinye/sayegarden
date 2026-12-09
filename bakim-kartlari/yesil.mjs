// Saye Plant bakım kitapçığı, yeşil tasarım.
//   node bakim-kartlari/yesil.mjs deve-tabani          → kartlar/<slug>-yesil.html
//   node bakim-kartlari/yesil.mjs --pdf deve-tabani    → ayrıca pdf/<slug>-yesil.pdf
// Adı verilmezse tüm bitkiler üretilir. Metinler careGuides.js ve bitkiler.js'ten, ortak çizimler build.mjs'ten gelir.

import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, statSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { tmpdir } from 'node:os'
import { careGuides } from '../src/data/careGuides.js'
import { plants } from './bitkiler.js'
import { art } from './cizimler.js'
import { DEFS, LOGO, POT, FRONT_OF_POT, ICON, POT_SECTION, monsteraFigure, esc, lowerTr, sentences, SPOTS, SPOT, careLabel, waterSteps, findEdge } from './build.mjs'

const ROOT = dirname(fileURLToPath(import.meta.url))
const OUT = join(ROOT, 'kartlar')
const PDF = join(ROOT, 'pdf')
const SITE = 'sayegarden.vercel.app'
const WHATSAPP = '+90 539 989 29 29'
const css = readFileSync(join(ROOT, 'kart-yesil.css'), 'utf8')

// Yeşil sayfalarda köşeden taşan soluk yaprak.
const bgLeaf = (pos, w, rot = 0, op = .07) => `<svg class="bgleaf" style="${pos};width:${w}mm" viewBox="-70 -142 140 150" aria-hidden="true"><g transform="rotate(${rot} 0 -68)"><use href="#leaf" fill="#fff" opacity="${op}"/></g></svg>`

const IC = {
  sun: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="#D9BE84" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>',
  drop: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="#D9BE84" stroke-width="1.5" stroke-linejoin="round"><path d="M12 3c3.6 4.4 6 7.7 6 10.7A6 6 0 0 1 6 13.7C6 10.7 8.4 7.4 12 3Z"/></svg>',
  mist: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="#D9BE84" stroke-width="1.5" stroke-linecap="round"><path d="M4 9h11a3 3 0 1 0-3-3M3 13h16a3 3 0 1 1-3 3M5 17h6"/></svg>',
  leaf: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="#D9BE84" stroke-width="1.5" stroke-linecap="round"><path d="M12 21V9"/><path d="M12 13c-4 0-6.5-2.5-6.5-6.5 4 0 6.5 2.5 6.5 6.5Z"/><path d="M12 10c0-3.6 2.2-6 6-6 0 3.6-2.2 6-6 6Z"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="#2E6B47"><path d="M12 2.2A9.8 9.8 0 0 0 3.6 17l-1.3 4.8 4.9-1.3A9.8 9.8 0 1 0 12 2.2Zm0 17.9c-1.5 0-3-.4-4.2-1.2l-.3-.2-2.9.8.8-2.8-.2-.3A8.1 8.1 0 1 1 12 20.1Zm4.5-6c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>',
}

// Sorunun belirtisine göre küçük yaprak çizimi.
function issueIcon(title) {
  const t = lowerTr(title)
  const leaf = 'M18 32C9 27 6 18 9 10C12 6 18 5 18 5C18 5 24 6 27 10C30 18 27 27 18 32Z'
  let body = `<path d="${leaf}" fill="#57966A"/>`
  if (/sarar|solgun|soluk/.test(t)) body = `<path d="${leaf}" fill="#D8C25A"/><path d="M18 32C12 28 10 22 11 16" stroke="#B9A03E" stroke-width="1.2" fill="none"/>`
  else if (/kahverengi|kuru|leke|gevrek/.test(t)) body = `<path d="${leaf}" fill="#57966A" stroke="#9A6A3C" stroke-width="2.4"/><circle cx="21" cy="17" r="2" fill="#8A5A30"/>`
  else if (/yarıl|açıl|açmıyor/.test(t)) body = `<path d="${leaf}" fill="#57966A"/><path d="M18 9v6" stroke="#C7DEC0" stroke-width="1.4" stroke-dasharray="1.5 1.5"/>`
  else if (/düş|döküy|sark|devril|yumuşa/.test(t)) body = `<g transform="rotate(38 18 32)"><path d="${leaf}" fill="#57966A"/></g>`
  return `<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="17" fill="#FAF7EF" fill-opacity=".14"/>${body}<path d="M18 31V9" stroke="#FAF7EF" stroke-opacity=".5" stroke-width="1"/></svg>`
}

// Bitkinin odada durabileceği dört yer: pencere önü, aydınlık oda, loş köşe, lamba.
function roomSvg(spots, best) {
  const X = { a: 58, b: 132, c: 200, d: 262 }
  const NAME = { a: 'Pencere önü', b: 'Aydınlık oda', c: 'Loş köşe', d: 'Lamba ışığı' }
  const miniPlant = (x, dim) => `<g transform="translate(${x} 148)" opacity="${dim ? .4 : 1}">
      <g transform="translate(0 -12)">
        <use href="#leaf" fill="#2F6B3A" transform="translate(-3 0) rotate(-38) scale(.16)"/>
        <use href="#leaf" fill="#3C7F55" transform="translate(3 0) rotate(34) scale(.15)"/>
        <use href="#leaf" fill="#24562F" transform="translate(0 -2) rotate(2) scale(.18)"/>
      </g>
      <path d="M-9 -12L-7 4H7L9 -12Z" fill="#C2683F"/><path d="M2 -12H9L7 4H2Z" fill="#A3532F"/><ellipse cx="0" cy="-12" rx="9" ry="1.8" fill="#D37E55"/>
    </g>`
  const mark = (s) => {
    const x = X[s]
    if (s === best) return `<g transform="translate(${x} 84)"><circle r="9.5" fill="#D9BE84"/><path d="M0-5.2l1.6 3.3 3.6.5-2.6 2.5.6 3.6L0 3l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5Z" fill="#173F28"/></g>`
    if (spots.includes(s)) return `<g transform="translate(${x} 84)"><circle r="8" fill="#57966A"/><path d="M-3.4 0l2.4 2.4 4.6-4.8" stroke="#FAF7EF" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`
    return `<g transform="translate(${x} 84)"><circle r="8" fill="#B9AE9A"/><path d="M-3 -3l6 6M3 -3l-6 6" stroke="#FAF7EF" stroke-width="1.8" stroke-linecap="round"/></g>`
  }
  return `<svg viewBox="0 0 300 172" role="img" aria-label="Oda çizimi: bitkinin pencere önü, aydınlık oda, loş köşe ve lamba ışığındaki uygunluğu">
    <defs>
      <linearGradient id="dim" x1="0" x2="1"><stop offset=".45" stop-color="#1E3326" stop-opacity="0"/><stop offset="1" stop-color="#1E3326" stop-opacity=".42"/></linearGradient>
      <radialGradient id="glow"><stop offset="0" stop-color="#FFE7A0" stop-opacity=".55"/><stop offset="1" stop-color="#FFE7A0" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="300" height="126" fill="#F3EEE0"/>
    <rect y="126" width="300" height="46" fill="#DCCAA6"/>
    <g stroke="#C9B48C" stroke-width=".8">${[138, 150, 162].map((y) => `<path d="M0 ${y}H300"/>`).join('')}</g>
    <rect y="122" width="300" height="5" fill="#E9E1CF"/>
    <!-- pencere ve güneş -->
    <path d="M22 98L94 98L150 172L36 172Z" fill="#F6D67A" opacity=".38"/>
    <rect x="20" y="16" width="76" height="80" rx="2" fill="#FFFFFF"/>
    <rect x="25" y="21" width="66" height="70" fill="#CFE6EE"/>
    <circle cx="76" cy="34" r="9" fill="#F6D67A"/>
    <path d="M58 21V91M25 56H91" stroke="#FFFFFF" stroke-width="3"/>
    <rect x="16" y="94" width="84" height="5" rx="1" fill="#E9E1CF"/>
    <!-- tablo -->
    <rect x="162" y="30" width="34" height="26" rx="1" fill="#C7DEC0" stroke="#B8A57E" stroke-width="2"/>
    <path d="M166 52l8-10 6 6 5-4 7 8Z" fill="#57966A"/>
    <!-- lamba -->
    <circle cx="262" cy="70" r="34" fill="url(#glow)"/>
    <path d="M262 64V146M254 146H270" stroke="#7A6A55" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M250 64H274L269 50H255Z" fill="#E8D9A8"/>
    <rect width="300" height="172" fill="url(#dim)"/>
    ${SPOTS.map((s) => miniPlant(X[s], !spots.includes(s) && s !== best)).join('')}
    ${SPOTS.map(mark).join('')}
    <g font-family="DM Sans, sans-serif" font-size="7.4" font-weight="600" fill="#3E3324" text-anchor="middle">
      ${SPOTS.map((s) => `<text x="${X[s]}" y="166">${NAME[s]}</text>`).join('')}
    </g>
  </svg>`
}

// Beslenme planı. Saksı toprağında 12 ay etkili uzun salınımlı gübre vardır; Saye sıvı bitki besini takviyedir.
// Uzun salınımlı gübre sıcakta ve hep nemli toprakta daha hızlı çözünür; bu yüzden ilk yıl takviye dozu düşük tutulur.
const FEEDING = `<div class="feed">
        <h4>Beslenme planım</h4>
        <div class="tl">
          <div><i class="s0"></i><b>0–3. ay</b><span>Gübre yok. Toprağımdaki uzun salınımlı gübre yeter.</span></div>
          <div><i class="s1"></i><b>3–12. ay</b><span>2 ayda bir takviye, etiketteki dozun <em>dörtte biri</em>.</span></div>
          <div><i class="s2"></i><b>12. aydan sonra</b><span>2 ayda bir, etiketteki dozun <em>yarısı</em>.</span></div>
        </div>
        <p>Yalnızca mart–eylül arası verin, kışın vermeyin. Sıvı besini önce bir şişede suyla karıştırın, sonra hazneye dökün; konsantre hâliyle asla dökmeyin. Yaprak uçları kahverengileşirse ya da toprakta beyaz bir kabuk görürseniz besine ara verin ve bize yazın.</p>
      </div>`

const dots = (n) => `<span class="dots">${[1, 2, 3, 4].map((i) => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span>`

function scores(g, p) {
  const light = { a: 4, b: 3, c: 2, d: 1 }[p.best]
  const water = g.weeks <= 2 ? 3 : g.dry ? 1 : 2
  const c = lowerTr(g.climate)
  const hum = /yüksek|nemli havayı|nemi sever/.test(c) ? 3 : /kuru (ev )?havayı sever|ek nem gerektirmez|ek nem istemez|kuru ev havası/.test(c) ? 1 : 2
  const humText = { 1: 'Kuru havaya dayanır', 2: 'Normal ev nemi yeter', 3: 'Nemli havayı sever' }[hum]
  const ease = { 'Çok kolay': 4, Kolay: 3, 'Orta zorluk': 2, 'Özen ister': 1 }[p.level] ?? 2
  const row = (ic, k, sub, n) => `<div class="row2">${ic}<div class="k">${k}<small>${esc(sub)}</small></div>${dots(n)}</div>`
  return `<div class="scores">
        <h4>Bakım karnem</h4>
        ${row(IC.sun, 'Işık', p.lightShort, light)}
        ${row(IC.drop, 'Su', `Hazne ${g.weeks} haftada bir`, water)}
        ${row(IC.mist, 'Nem', humText, hum)}
        ${row(IC.leaf, 'Kolaylık', p.level, ease)}
      </div>`
}

const folio = (n, name, right) => {
  const num = `<b>${String(n).padStart(2, '0')}</b>`
  return right ? `<div class="folio"><span>Saye Plant</span><span>${num}</span></div>` : `<div class="folio"><span>${num}</span><span>${esc(name)}</span></div>`
}

function booklet(key) {
  const g = careGuides[key]
  const p = plants[key]
  if (!g || !p) throw new Error(`Eksik bilgi: ${key}`)
  const latin = key === 'alocasia' ? 'Alocasia' : key.replace(/^\w/, (c) => c.toUpperCase()).replace("'compacta'", '‘Compacta’')
  const plant = art[key]()
  const artSvg = FRONT_OF_POT.has(key) ? POT + plant : plant + POT
  const names = [...new Set([...g.names, p.name])]
  const [lightLead, ...lightRest] = sentences(g.light)
  // Hazne 5. sayfada, besin aşağıdaki beslenme planında anlatılır; burada yalnızca bitkiye özel bakım kalır.
  const tasks = g.care.map((c) => [careLabel(c), c])
  const middle = p.figure === 'monstera' ? monsteraFigure() : `<div class="names" style="margin-top:3mm"><span>Anavatanı: ${esc(p.origin)}</span><span>${esc(p.family)}</span><span>Büyüme: ${esc(lowerTr(p.speed))}</span></div>`

  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Bakım Kitapçığı · ${esc(p.name)} · Saye Plant</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
<!-- Bu dosya bakim-kartlari/yesil.mjs ile üretilir; elle düzenlemeyin. -->
<style>
${css}
</style>
</head>
<body>
${DEFS}
<main class="sheet">

  <div class="label">Ön kapak</div>
  <div class="row"><div class="spread single">
    <section class="page green cover">
      ${bgLeaf('left:-16mm;top:-12mm', 46, 150, .06)}${bgLeaf('right:-18mm;bottom:22mm', 44, -130, .05)}
      <div class="frame"></div>
      <div class="logo">${LOGO}</div>
      <svg class="art" viewBox="-200 -300 400 390" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <circle cx="0" cy="-120" r="132" fill="#FAF7EF" fill-opacity=".07" />
        <circle cx="0" cy="-120" r="146" fill="none" stroke="#D9BE84" stroke-opacity=".35" stroke-width="1" />
        ${artSvg}
      </svg>
      <div class="title">
        <div class="eyebrow">Bakım kitapçığı</div>
        <h1>${esc(p.name)}</h1>
        <div class="latin">${esc(latin)}</div>
        <div class="badges"><span>${esc(p.level)}</span><span>${SPOT[p.best].short}</span><span>Hazne ${g.weeks} hafta</span></div>
      </div>
    </section>
  </div></div>

  <div class="label">Sayfa 2 – 3</div>
  <div class="row"><div class="spread">
    <section class="page">
      <div class="eyebrow">Tanışalım</div>
      <h2>Merhaba, ben <em>${esc(lowerTr(p.name))}</em>.</h2>
      <p class="lead">${esc(p.lead)}</p>
      <p style="margin-top:2.6mm">${esc(g.about)}</p>
      <div class="names">${names.map((n) => `<span>${esc(n)}</span>`).join('')}</div>
      ${middle}
      ${scores(g, p)}
      ${folio(2, p.name)}
    </section>

    <section class="page green">
      ${bgLeaf('right:-20mm;bottom:-14mm', 52, -24)}
      <div class="eyebrow">Kutudan çıkınca</div>
      <h2>Yolculuktan <em>yeni geldim</em></h2>
      <p class="lead">Birkaç gün karanlık bir kutudaydım. Yerleşmem için şunları yapın:</p>
      <ol class="steps">
        <li><div><b>Hemen çıkarın</b><p>Kutuyu dik tutun, şeridi çekip kapağı açın. Saksıyı yapraklardan değil, gövdeden tutun.</p></div></li>
        <li><div><b>Yerimi seçin</b><p>${SPOT[p.best].step}. Oda çizimi bir sonraki sayfada.</p></div></li>
        <li><div><b>Hazneyi doldurun</b><p>Haznenin ağzından oda sıcaklığında su dökün. İlk dolumu geldiğim gün yapın.</p></div></li>
        <li><div><b>İki hafta dokunmayın</b><p>Yerimi değiştirmeyin, saksımı değiştirmeyin. Alışmam için zaman tanıyın.</p></div></li>
      </ol>
      <div class="note">
        ${ICON.sprout('#D9BE84')}
        <p>${esc(p.firstDays || 'İlk günlerde bir iki yaprağımın sararması ya da biraz yorgun görünmem olağandır. Yolculuktan sonra alışıyorum; sabırlı olun.')}</p>
      </div>
      ${folio(3, p.name, true)}
    </section>
  </div></div>

  <div class="label">Sayfa 4 – 5</div>
  <div class="row"><div class="spread">
    <section class="page green">
      <div class="eyebrow">Işık</div>
      <h2>Evde <em>en sevdiğim yer</em></h2>
      <p class="lead">${esc(lightLead)}</p>
      <div class="room">${roomSvg(g.spots, p.best)}</div>
      <div class="legend"><span><i style="background:#D9BE84"></i>En iyi yerim</span><span><i style="background:#57966A"></i>Olur</span><span><i style="background:#B9AE9A"></i>Uygun değil</span></div>
      <p style="margin-top:3mm">${esc(lightRest.join(' '))}</p>
      <div class="tip">
        ${ICON.hand.replace(/#B08D57/g, '#D9BE84')}
        <div><h4>Severim · Sevmem</h4><p>${esc(p.likes)} <b style="color:#D9BE84">Ama</b> ${esc(lowerTr(p.dislikes.charAt(0)) + p.dislikes.slice(1))}</p></div>
      </div>
      ${folio(4, p.name)}
    </section>

    <section class="page light">
      <div class="eyebrow">Su</div>
      <h2>Sulamayı <em>saksıya</em> bırakın</h2>
      <div class="big-num"><div class="circle">${g.weeks}</div><span>Haftada bir<br/>hazneye bakın</span></div>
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
        <div class="key"><span><i style="background:#3C7F55"></i>Büyüme dönemi</span><span><i style="background:#FAF7EF"></i>Dinlenme</span></div>
      </div>
      <p class="growth">${esc(g.growth)}</p>
      ${FEEDING}
      <ul class="tasks">
        ${tasks.map(([k, v]) => `<li><span>${esc(k)}</span><div>${esc(v)}</div></li>`).join('\n        ')}
      </ul>
      <div class="climate">
        <div><small>Sıcaklık</small><strong>${esc(g.temp)}</strong></div>
        <div><small>Ortam</small><p>${esc(g.climate)}</p></div>
      </div>
      ${folio(6, p.name)}
    </section>

    <section class="page green">
      ${bgLeaf('right:-22mm;top:-16mm', 50, 200)}
      <div class="eyebrow">Sorun giderme</div>
      <h2>Bir şey mi <em>var?</em></h2>
      <div class="issues">
        ${g.problems.map(([h, t]) => `<div class="issue">${issueIcon(h)}<div><h3>${esc(h)}</h3><p>${esc(t)}</p></div></div>`).join('\n        ')}
      </div>
      <div class="faq">
        ${g.faq.map(([q, a]) => `<div><b>${esc(q)}</b><p>${esc(a)}</p></div>`).join('\n        ')}
      </div>
      <div class="help">${IC.chat}<p><b>Emin olamadınız mı?</b> Bir fotoğrafımı WhatsApp’tan gönderin, birlikte bakalım.</p></div>
      ${folio(7, p.name, true)}
    </section>
  </div></div>

  <div class="label">Arka kapak</div>
  <div class="row"><div class="spread single">
    <section class="page green back">
      ${bgLeaf('left:-18mm;bottom:-12mm', 50, 30, .06)}${bgLeaf('right:-16mm;top:-10mm', 42, -150, .05)}
      <div class="frame"></div>
      <div class="eyebrow">Yanınızdayız</div>
      <h2>Aklınıza takılan <em>her şey</em> için</h2>
      <p>Bitkiniz iki haftadan uzun süre yorgun görünüyorsa bir fotoğrafını gönderin, birlikte bakalım. Hasarlı geldiyse ücretsiz yenisini yollarız.</p>
      <div class="contact">
        <div>${ICON.whatsapp.replace(/#CDB083/g, '#D9BE84')}<div><small>WhatsApp</small><strong>${WHATSAPP}</strong></div></div>
        <div>${ICON.globe.replace(/#CDB083/g, '#D9BE84')}<div><small>${esc(p.name)} bakım rehberi</small><strong class="url">${SITE}/bakim/${p.slug}</strong></div></div>
      </div>
      <div class="sign">
        <svg viewBox="-35 -35 70 98" style="width:7mm;color:#D9BE84"><use href="#clover" /></svg>
        <span>Saye Plant · Özenle seçildi, özenle paketlendi</span>
      </div>
    </section>
  </div></div>

</main>
</body>
</html>
`
}

// ---------------------------------------------------------------- Çalıştır
const args = process.argv.slice(2)
const wantPdf = args.includes('--pdf')
const only = args.filter((a) => !a.startsWith('--'))
const keys = Object.keys(plants).filter((k) => !only.length || only.includes(plants[k].slug))
mkdirSync(OUT, { recursive: true })
for (const k of keys) writeFileSync(join(OUT, `${plants[k].slug}-yesil.html`), booklet(k))
console.log(`${keys.length} yeşil kitapçık yazıldı → ${OUT}`)

if (wantPdf) {
  const edge = findEdge()
  if (!edge) throw new Error('Microsoft Edge bulunamadı')
  mkdirSync(PDF, { recursive: true })
  for (const k of keys) {
    const slug = `${plants[k].slug}-yesil`
    const file = join(PDF, `${slug}.pdf`)
    rmSync(file, { force: true })
    spawnSync(edge, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--user-data-dir=${join(tmpdir(), `saye-kart-pdf-${slug}`)}`,
      '--virtual-time-budget=8000', `--print-to-pdf=${file}`, pathToFileURL(join(OUT, `${slug}.html`)).href], { stdio: 'ignore' })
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
