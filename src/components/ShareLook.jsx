import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { viewFor, opts3d, potHex } from './RoomView.jsx'
import { potColors, stands, stones } from '../data/products.js'
import { Close } from './Icons.jsx'

// Müşterinin 3B'de hazırladığı bitki: tek resim ve seçimi taşıyan bağlantı.
const W = 1080, H = 1350

function backdrop(g, evening) {
  const oval = (x, y, rx, ry, stops) => {
    g.save(); g.translate(x, y); g.scale(rx, ry)
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    stops.forEach(([o, c]) => gr.addColorStop(o, c))
    g.fillStyle = gr; g.fillRect(-x / rx, -y / ry, W / rx, H / ry); g.restore()
  }
  if (evening) {
    oval(W * 0.5, H * 0.44, W * 0.95, H * 0.72, [[0, '#8A6647'], [0.52, '#5C432F'], [1, '#33261C']])
    oval(W * 0.8, H * 0.06, W * 0.8, H * 0.6, [[0, 'rgba(255,196,128,.5)'], [1, 'rgba(255,176,104,0)']])
  } else oval(W * 0.5, H * 0.38, W * 0.95, H * 0.8, [[0, '#FDFBF6'], [0.55, '#F1EBDF'], [1, '#E3DACB']])
}

const details = (cfg) => [
  `${potColors.find((c) => c.id === cfg.pot)?.name} saksı`,
  cfg.stand && `${stands.find((s) => s.id === cfg.stand)?.name} stand`,
  cfg.stone && stones.find((s) => s.id === cfg.stone)?.name,
].filter(Boolean).join(' · ')

async function picture(product, cfg, evening) {
  const [{ getStage }] = await Promise.all([
    import('../lib/stage3d.js'),
    document.fonts?.load('500 76px "Cormorant Garamond"').catch(() => {}),
    document.fonts?.load('400 32px "DM Sans"').catch(() => {}),
  ])
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d')
  backdrop(g, evening)
  await getStage().snapshot(product, potHex(cfg.pot), opts3d(cfg.stand, cfg.stone), evening, W, H, (info) => viewFor('front', info, W, H, { top: 70, bottom: 270, solo: true }), (canvas) => g.drawImage(canvas, 0, 0, W, H))
  g.textAlign = 'center'
  g.fillStyle = evening ? '#FBF8F2' : '#1F3529'
  let size = 78
  do { g.font = `500 ${size}px "Cormorant Garamond", Georgia, serif`; size -= 4 } while (g.measureText(product.name).width > W - 120)
  g.fillText(product.name, W / 2, H - 158)
  g.globalAlpha = 0.75
  g.font = '400 32px "DM Sans", system-ui, sans-serif'
  g.fillText(details(cfg), W / 2, H - 104)
  g.font = '600 24px "DM Sans", system-ui, sans-serif'
  if ('letterSpacing' in g) g.letterSpacing = '5px'
  g.fillText('SAYE PLANT', W / 2, H - 48)
  const blob = await new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('resim'))), 'image/jpeg', 0.92))
  return { url: URL.createObjectURL(blob), file: new File([blob], `saye-plant-${product.slug}.jpg`, { type: 'image/jpeg' }) }
}

function linkOf(product, cfg, evening) {
  const q = new URLSearchParams({ gor: '3b', saksi: cfg.pot })
  if (cfg.stand) q.set('stand', cfg.stand)
  if (cfg.stone) q.set('tas', cfg.stone)
  if (evening) q.set('isik', 'aksam')
  return `${window.location.origin}/bitkiler/${product.slug}?${q}`
}

function Dialog({ product, cfg, evening, onClose }) {
  const [pic, setPic] = useState(null)
  const [note, setNote] = useState('')
  const link = linkOf(product, cfg, evening)
  const text = `${product.name}, ${details(cfg)}. Sence nasıl?\n${link}`
  useEffect(() => {
    let live = true, made
    picture(product, cfg, evening).then((p) => { made = p; if (live) setPic(p); else URL.revokeObjectURL(p.url) }).catch(() => live && setNote('Resim hazırlanamadı. Bağlantıyı yine de gönderebilirsiniz.'))
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    window.addEventListener('keydown', onKey, true)
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { live = false; if (made) URL.revokeObjectURL(made.url); window.removeEventListener('keydown', onKey, true); document.body.style.overflow = old }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  // Telefonda resim ve bağlantı birlikte gider; bilgisayarda WhatsApp yalnızca yazıyı alır, resim ayrıca indirilir.
  const native = Boolean(pic && window.matchMedia?.('(pointer: coarse)').matches && navigator.canShare?.({ files: [pic.file] }))
  const share = () => navigator.share({ files: [pic.file], text }).catch((e) => { if (e?.name !== 'AbortError') setNote('Paylaşım açılamadı. Resmi indirip gönderebilirsiniz.') })
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setNote('Bağlantı kopyalandı.') } catch { setNote('Bağlantı kopyalanamadı.') }
  }
  const main = 'flex w-full items-center justify-center rounded-full bg-moss px-5 py-3.5 font-ui text-sm font-medium text-cream transition-colors hover:bg-moss-dark'
  const soft = 'flex flex-1 items-center justify-center whitespace-nowrap rounded-full border border-moss/25 px-3 py-3 font-ui text-sm font-medium text-moss transition-colors hover:bg-moss/5'
  const wa = `https://wa.me/?text=${encodeURIComponent(text)}`
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Bitkinizi paylaşın" onClick={(e) => e.target === e.currentTarget && onClose()} className="fixed inset-0 z-[75] flex animate-[pagein_0.25s_ease] items-end justify-center overflow-y-auto bg-ink/55 sm:items-center sm:p-6">
      <div className="max-h-full w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-cream p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:grid sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-8 sm:rounded-3xl sm:p-6">
        <div className="mx-auto aspect-[4/5] h-[min(50svh,30rem)] overflow-hidden rounded-2xl bg-sand sm:h-[min(70svh,30rem)]">
          {pic ? <img src={pic.url} alt={`${product.name}, ${details(cfg)}`} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center font-ui text-sm text-ink/50">{note ? '' : 'Resim hazırlanıyor…'}</div>}
        </div>
        <div className="relative mt-5 sm:mt-0">
          <div className="flex items-start justify-between gap-3">
            <p className="font-serif text-3xl leading-tight text-ink">Bitkinizi paylaşın</p>
            <button autoFocus onClick={onClose} aria-label="Paylaşmayı kapat" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sand text-moss hover:bg-mint"><Close /></button>
          </div>
          <p className="mt-2 font-ui text-sm leading-relaxed text-ink/65">{native ? 'Resim ve bağlantı birlikte gider.' : 'Bağlantıyı WhatsApp’tan gönderin, resmi indirip yanına ekleyin.'} Bağlantıyı açan, bitkiyi sizin seçiminizle görür.</p>
          <div className="mt-5 space-y-2.5">
            {native ? <button onClick={share} className={main}>Resimle paylaş</button> : <a href={wa} target="_blank" rel="noreferrer" className={main}>WhatsApp’ta gönder</a>}
            <div className="flex gap-2.5">
              {pic && <a href={pic.url} download={pic.file.name} className={soft}>Resmi indir</a>}
              <button onClick={copy} className={soft}>Bağlantıyı kopyala</button>
            </div>
          </div>
          <p role="status" className="mt-3 min-h-5 text-center font-ui text-xs text-ink/60">{note}</p>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default function ShareLook({ product, cfg, evening, className = '' }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label="Paylaş" title="Paylaş" className={`grid h-11 w-11 place-items-center rounded-full bg-cream/95 text-moss shadow-lg shadow-black/15 backdrop-blur transition hover:bg-white ${className}`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V3M7.5 7.5L12 3l4.5 4.5M5 12v8h14v-8" /></svg>
      </button>
      {open && <Dialog product={product} cfg={cfg} evening={evening} onClose={() => setOpen(false)} />}
    </>
  )
}
