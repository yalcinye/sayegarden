import { useCallback, useEffect, useRef, useState } from 'react'
import { arWay, inBrowser, modelUrl, openSceneViewer, openQuickLook, AR_FAIL } from '../lib/ar.js'

// "Odanızda canlı görün" düğmesi: telefona göre doğru yolu seçer, dosyayı önceden hazırlar,
// açılmazsa müşteriyi yarı yolda bırakmaz. Yolların açıklaması: lib/ar.js
const HELP = {
  android: 'Telefonunuz kamera izni sorarsa “İzin ver” deyin. Daha önce reddettiyseniz: Ayarlar › Uygulamalar › Google › İzinler › Kamera.',
  webxr: 'Adres çubuğunun solundaki simgeye dokunun, İzinler’den Kamera’yı ve Artırılmış gerçeklik’i açın, sonra yeniden deneyin.',
  iphone: 'Açılan ekranda üstten “AR”yi seçin ve telefonu yavaşça zeminde gezdirin.',
}

export default function LiveAr({ product, cfg, makeUsdz, glbUrl, pageUrl, btn, icon, text }) {
  const [way] = useState(arWay)
  const [kind, setKind] = useState(way) // android'de hazır model yoksa webxr'a döner
  const [file, setFile] = useState('')
  const [help, setHelp] = useState(false)
  const [tried, setTried] = useState(false)
  const [copied, setCopied] = useState(false)
  const viewer = useRef(null)

  // Dosya, müşteri seçim yaparken arkada hazırlanır. Seçim sürerken hep en son seçim beklenir.
  useEffect(() => {
    if (way !== 'iphone' && way !== 'android') return
    let live = true, made = ''
    setFile('')
    const t = setTimeout(async () => {
      try {
        if (way === 'iphone') { const u = URL.createObjectURL(await makeUsdz(product, cfg)); made = u; if (live) setFile(u); else URL.revokeObjectURL(u); return }
        const u = modelUrl(product, cfg)
        const ok = await fetch(u, { method: 'HEAD' }).then((r) => r.ok && (r.headers.get('content-type') || '').includes('gltf')).catch(() => false)
        if (!live) return
        if (ok) { setKind('android'); setFile(u); return }
        // Yeni eklenen ürünün hazır modeli yoksa: tarayıcının kendi kamera görüntüsü (WebXR)
        const [m] = await Promise.all([glbUrl(product, cfg), import('@google/model-viewer')])
        if (live) { setKind('webxr'); setFile(m) }
      } catch { if (live) setKind('none') }
    }, way === 'iphone' ? 1300 : 350)
    return () => { live = false; clearTimeout(t); if (made) URL.revokeObjectURL(made) }
  }, [product, cfg, way, makeUsdz, glbUrl])

  // WebXR: cihaz destekliyor mu, izin verildi mi?
  const [xr, setXr] = useState(false)
  useEffect(() => {
    const el = viewer.current
    if (kind !== 'webxr' || !file || !el) return
    const load = () => (el.canActivateAR ? setXr(true) : setKind('none'))
    const state = (e) => { if (e.detail?.status === 'failed') setHelp(true) }
    el.addEventListener('load', load); el.addEventListener('ar-status', state)
    if (el.loaded) load()
    return () => { el.removeEventListener('load', load); el.removeEventListener('ar-status', state) }
  }, [kind, file])

  // Görüntüleyici açılmadıysa yardım kendiliğinden görünür.
  useEffect(() => {
    const check = () => {
      if (window.location.hash !== AR_FAIL) return
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
      setTried(true); setHelp(true)
    }
    check()
    window.addEventListener('hashchange', check)
    return () => window.removeEventListener('hashchange', check)
  }, [])

  const wait = useRef(0)
  useEffect(() => () => clearTimeout(wait.current), [])
  const start = useCallback(() => {
    setHelp(false); setTried(true)
    if (kind === 'webxr') { viewer.current?.activateAR(); return }
    if (kind === 'iphone') openQuickLook(file); else openSceneViewer(file, product.name)
    clearTimeout(wait.current)
    wait.current = setTimeout(() => { if (kind !== 'iphone' && document.visibilityState === 'visible' && document.hasFocus()) setHelp(true) }, 3500)
  }, [kind, file, product])

  const copy = async () => { try { await navigator.clipboard.writeText(pageUrl); setCopied(true) } catch { setCopied(false) } }

  if (kind === 'safari' || kind === 'chrome') {
    const name = kind === 'safari' ? 'Safari' : 'Chrome'
    return (
      <div className="rounded-2xl bg-cream/[0.06] p-4 ring-1 ring-cream/10">
        <p className="font-serif text-xl leading-tight">{name}’de açın, odanızda görün</p>
        <p className="mt-1 font-ui text-xs leading-relaxed text-cream/65">Şu an bir uygulamanın içindeki tarayıcıdasınız; kamera görünümü burada açılmaz. Seçiminiz {name}’de aynen gelir.</p>
        <div className="mt-3 flex gap-2">
          <a href={inBrowser(pageUrl, kind)} className={`${btn} flex-1 bg-cream px-4 py-3 text-moss hover:bg-white`}>{name}’de aç</a>
          <button onClick={copy} className={`${btn} border border-cream/30 px-4 py-3 hover:bg-cream/10`}>{copied ? 'Kopyalandı' : 'Bağlantıyı kopyala'}</button>
        </div>
      </div>
    )
  }
  if (kind === 'none') return <p className="rounded-xl bg-cream/[0.06] px-4 py-3 font-ui text-xs leading-relaxed text-cream/65 ring-1 ring-cream/10">Bu telefon canlı kamera görünümünü desteklemiyor. Aşağıdan odanızın fotoğrafını çekip bitkiyi gerçek boyuyla yerleştirebilirsiniz.</p>

  const ready = file && (kind !== 'webxr' || xr)
  return (
    <div>
      {kind === 'webxr' && file && (
        <div className="pointer-events-none fixed left-0 top-0 h-px w-px overflow-hidden opacity-0" aria-hidden="true">
          <model-viewer ref={viewer} src={file} loading="eager" reveal="auto" ar="" ar-modes="webxr" ar-scale="fixed" ar-placement="floor" interaction-prompt="none" style={{ width: '64px', height: '64px' }}><span slot="ar-button" /></model-viewer>
        </div>
      )}
      <button onClick={start} disabled={!ready} className={`${btn} w-full bg-cream px-5 py-3.5 text-base text-moss hover:bg-white disabled:opacity-60`}>{icon} {ready ? 'Odanızda canlı görün' : 'Hazırlanıyor…'}</button>
      <p className="mt-2 text-center font-ui text-xs leading-relaxed text-cream/55">{text}</p>
      <p className="mt-1.5 text-center font-ui text-xs leading-relaxed text-cream/80">Bitki koyduğunuz yerde kalır.<br />Tek parmakla taşıyın, iki parmakla döndürün.</p>
      {help ? (
        <div role="status" className="mt-3 rounded-xl bg-cream/[0.06] px-4 py-3 font-ui text-xs leading-relaxed text-cream/75 ring-1 ring-[#E8B98F]/50">
          <b className="text-cream">Kamera açılmadı mı?</b> {HELP[kind]} Olmazsa aşağıdaki “Fotoğraf çek” ile bitkiyi odanızın fotoğrafında görebilirsiniz.
        </div>
      ) : tried && <button onClick={() => setHelp(true)} className="mx-auto mt-1 block py-1.5 font-ui text-xs text-cream/70 underline underline-offset-4">Açılmadı mı?</button>}
    </div>
  )
}
