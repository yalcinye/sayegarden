import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import GiftCardArt from '../components/GiftCardArt.jsx'
import AccessoryArt from '../components/AccessoryArt.jsx'
import { accessories } from '../data/accessories.js'
import ProductCard from '../components/ProductCard.jsx'
import BambooCard from '../components/BambooCard.jsx'
import KitchenCard from '../components/KitchenCard.jsx'
import { KITCHEN } from '../data/kitchen.js'
import { BAMBOO, stalks } from '../data/bamboo.js'
import { categories, sizes, SALES_OPEN } from '../data/products.js'
import { useProducts } from '../products.jsx'
import { plain, guideFor } from '../lib/plants.js'
import { inLight } from '../components/CareArt.jsx'
import { ICONS } from '../components/FinderIcons.jsx'
import { recentIds } from '../lib/recent.js'
import useTitle, { useDescription } from '../lib/useTitle.js'
import PetBanner from '../components/PetBanner.jsx'
import { Search, PawMark } from '../components/Icons.jsx'

// Işık filtresi: bitkinin bakım rehberindeki yerlerine göre (a: güneşli pencere … d: lamba ışığı). Kural: CareArt.jsx, inLight.
const LIGHTS = [
  ['a', 'Güneşli', 'Güneşli pencereler için', 'Güneş alan pencere önünü seven bitkiler. Yazın sert öğle güneşinde araya bir tül perde çekin.'],
  ['b', 'Aydınlık', 'Aydınlık odalar için', 'Bol ışık alan ama güneş vurmayan bir odada en iyi hâline ulaşan bitkiler.'],
  ['c', 'Loş köşe', 'Loş köşelere dayananlar', 'Az ışıkta da yeşil kalan bitkiler. Loşta daha yavaş büyürler; aydınlık bir odada daha gür olurlar.'],
  ['d', 'Lamba ışığı', 'Lamba ışığına dayananlar', 'Her gün 14–16 saat açık kalan bir lambayla idare edebilen bitkiler. Biraz gün ışığı her zaman daha iyidir.'],
]

// Google ve paylaşımlarda görünen kategori açıklamaları.
const ABOUT = {
  kolay: 'Az ilgiyle yaşayan, yeni başlayanlara uygun salon bitkileri. Kendi kendini sulayan saksılarında gelir.',
  'az-isik': 'Loş köşelere dayanan salon bitkileri: paşa kılıcı, zamia ve ötekiler. Kendi kendini sulayan saksılarında gelir.',
  'evcil-dostu': 'ASPCA listesine göre kedi ve köpekler için zehirli olmayan salon bitkileri. Kendi kendini sulayan saksılarında gelir.',
  buyuk: 'Salonun boş köşesini dolduran büyük bitkiler. Kendi kendini sulayan saksılarında, dikilmiş ve sulanmış olarak gelir.',
  hediye: 'Hediye edilecek salon bitkileri. Saksı rengini siz seçin, kişisel notunuzu fiyat bilgisi olmadan ekleyelim.',
}

const sorts = { onerilen: 'Önerilen', artan: 'Fiyat: düşükten yükseğe', azalan: 'Fiyat: yüksekten düşüğe' }

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const { products, loading, failed, reload } = useProducts()
  const cat = params.get('kategori') || ''
  const size = sizes.includes(params.get('boyut')) ? params.get('boyut') : ''
  const query = params.get('ara') || ''
  const light = LIGHTS.some(([id]) => id === params.get('isik')) ? params.get('isik') : ''
  const searching = params.has('ara')
  const input = useRef(null)
  useEffect(() => { if (searching) input.current.focus() }, [searching])
  const [sort, setSort] = useState('onerilen')

  const list = useMemo(() => {
    let r = products.filter((p) => (!cat || p.categories.includes(cat)) && (!size || p.size === size) && (!light || inLight(p, guideFor(p), light)) && plain(`${p.name} ${p.latin || ''}`).includes(plain(query.trim())))
    if (sort === 'artan') r = [...r].sort((a, b) => a.price - b.price)
    if (sort === 'azalan') r = [...r].sort((a, b) => b.price - a.price)
    return r
  }, [products, cat, size, sort, query, light])
  const [recent] = useState(recentIds)
  const seen = recent.map((id) => products.find((p) => p.id === id)).filter(Boolean).slice(0, 4)

  // Aramada aksesuarlar da çıkar (toprak, taş, besin…)
  const q = plain(query.trim())
  const hits = q.length > 1 ? accessories.filter((a) => plain(`${a.name} ${a.keys}`).includes(q)) : []

  // Şans bambusu ayrı bir ürün sayfasıdır; uygun süzgeçlerde listede de görünür.
  const bamboo = !size && (!cat || cat === 'hediye' || cat === 'kolay') && (!light || light === 'b') && (!q || plain(BAMBOO.keys).includes(q))
  const bambooAt = sort === 'onerilen' ? (q ? 0 : 3) : sort === 'artan' ? list.filter((p) => p.price < stalks[0].price).length : list.filter((p) => p.price > stalks[0].price).length
  const kitchen = !size && (!cat || cat === 'hediye') && !light && (!q || plain(KITCHEN.keys).includes(q))
  const special = bamboo || kitchen
  const total = list.length + (bamboo ? 1 : 0) + (kitchen ? 1 : 0)

  const title = categories.find((c) => c.id === cat)?.name || (size ? `${size} Bitkiler` : light ? LIGHTS.find(([id]) => id === light)[2] : 'Tüm Bitkiler')
  useTitle(title)
  useDescription(ABOUT[cat] || (size ? `${size} boy salon bitkileri: saksısına dikilmiş ve sulanmış olarak, kendi kendini sulayan saksısında gelir.` : light ? LIGHTS.find(([id]) => id === light)[3] : 'Deve tabanından paşa kılıcına, kendi kendini sulayan saksılarda salon bitkileri. Işığa, boya ve bakım kolaylığına göre seçin.'))
  const note = LIGHTS.find(([id]) => id === (light || (cat === 'az-isik' && 'c')))?.[3]
  const setFilter = (key, value) => {
    const next = new URLSearchParams(params)
    value || key === 'ara' ? next.set(key, value) : next.delete(key)
    setParams(next, { replace: key === 'ara' })
  }
  const chip = (active) => `shrink-0 rounded-full px-4 py-1.5 font-ui text-sm transition-colors ${active ? 'bg-moss text-cream' : 'bg-sand text-ink/80 hover:bg-mint'}`

  return (
    <section className="container-x py-10 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1 className="h-display text-5xl sm:text-6xl">{title}</h1>
        {/* Telefon ve tablet için; bilgisayarda üst çubuktaki kutu kullanılır (Header.jsx, HeaderSearch) */}
        <label className="flex w-full items-center gap-3 border-b border-ink/30 pb-2 focus-within:border-moss sm:w-72 lg:hidden">
          <Search width={18} height={18} strokeWidth={1.5} className="text-ink/60" />
          <input ref={input} type="search" value={query} onChange={(e) => setFilter('ara', e.target.value)} placeholder="Bitki ara" aria-label="Bitki ara" autoComplete="off" spellCheck={false} className="w-full bg-transparent font-ui text-base focus:outline-none" />
        </label>
      </div>

      <div className="no-scrollbar -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
        <button className={chip(!cat && !size && !query && !light)} onClick={() => setParams({})}>Tümü</button>
        {sizes.map((s) => <button key={s} className={chip(size === s)} onClick={() => setFilter('boyut', size === s ? '' : s)}>{s}</button>)}
        {categories.filter((c) => c.id !== 'buyuk' || cat === 'buyuk').map((c) => <button key={c.id} className={chip(cat === c.id)} onClick={() => setFilter('kategori', cat === c.id ? '' : c.id)}>{c.id === 'evcil-dostu' && <PawMark className={`mr-1.5 inline-block h-3.5 w-3.5 align-[-2px] ${cat === c.id ? 'text-brass-light' : 'text-[#B5533C]'}`} />}{c.name}</button>)}
      </div>

      <div className="mt-5 flex items-center gap-3">
        <span className="shrink-0 font-ui text-xs font-medium uppercase tracking-[0.16em] text-ink/50">Işık</span>
        <div className="no-scrollbar -mr-5 flex gap-2 overflow-x-auto pr-5 sm:mr-0 sm:flex-wrap sm:pr-0" role="group" aria-label="Işığa göre süz">
          {LIGHTS.map(([id, t]) => (
            <button key={id} onClick={() => setFilter('isik', light === id ? '' : id)} aria-pressed={light === id} className={`flex shrink-0 items-center gap-1.5 rounded-full py-1 pl-1.5 pr-3.5 font-ui text-sm ring-1 transition-colors ${light === id ? 'bg-moss text-cream ring-moss' : 'bg-white/60 text-ink/80 ring-ink/10 hover:ring-moss/40'}`}>
              <span className={`grid h-6 w-6 place-items-center rounded-full ${light === id ? 'bg-cream/15' : 'bg-mint'}`}><svg viewBox="0 0 56 56" className="h-4 w-4" aria-hidden="true">{ICONS[id]}</svg></span>{t}
            </button>
          ))}
        </div>
      </div>

      {note && <p className="mt-5 max-w-2xl font-ui text-[15px] leading-relaxed text-ink/75">{note}</p>}

      {cat === 'evcil-dostu' && <PetBanner />}

      {cat === 'hediye' && (
        <><Link to="/hediye-sihirbazi" className="mt-8 flex items-center justify-between gap-5 rounded-lg bg-moss p-5 text-cream transition-colors hover:bg-moss-dark sm:p-7">
          <span><span className="block font-serif text-2xl leading-tight sm:text-3xl">Hediyenizi birlikte hazırlayalım</span><span className="mt-1 block font-ui text-sm text-cream/80">Dört kısa soruda bitkisi, saksı rengi ve notu hazır.</span></span>
          <span className="shrink-0 rounded-full bg-cream px-5 py-2.5 font-ui text-sm font-medium text-moss">Başlayın</span>
        </Link>
        <Link to="/hediye-karti" className="mt-3 flex items-center gap-5 rounded-lg bg-sand p-5 transition-colors hover:bg-mint sm:gap-8 sm:p-6">
          <span className="w-24 shrink-0 sm:w-36"><GiftCardArt design="orman" small /></span>
          <span><span className="block font-serif text-2xl leading-tight sm:text-3xl">Karar veremediniz mi?</span><span className="mt-1 block font-ui text-sm text-ink/75">Hediye kartı gönderin, bitkisini kendisi seçsin.</span></span>
        </Link></>
      )}

      <h2 className="sr-only">Bitki listesi</h2>
      <div className="mt-8 flex items-center justify-between gap-4 font-ui text-sm">
        <span className="text-ink/60">{loading || (!total && hits.length) ? '' : `${total} bitki`}</span>
        {SALES_OPEN && <label className="flex items-center gap-2">
          <span className="text-ink/60">Sırala:</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-md border border-ink/15 bg-transparent px-3 py-1.5 focus:outline-none">
            {Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>}
      </div>

      {hits.length > 0 && (
        <div className="mt-6">
          <h2 className="font-serif text-2xl">Toprak ve bakım</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {hits.map((a) => (
              <li key={a.slug}>
                <Link to="/toprak-ve-bakim" className="flex items-center gap-4 rounded-2xl bg-sand p-3 transition-colors hover:bg-mint">
                  <AccessoryArt item={a} className="h-20 w-auto shrink-0" />
                  <span><span className="block font-serif text-xl leading-tight">{a.name}</span><span className="mt-1 block font-ui text-sm text-ink/65">{a.options.filter((o) => o.liters).map((o) => o.label).join(', ') || 'İncele'}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {loading ? (
        <p className="py-20 text-center font-ui text-ink/50">Bitkiler yükleniyor…</p>
      ) : failed && products.length === 0 ? (
        <div className="py-20 text-center"><p className="font-serif text-2xl">Bitkileri şu an yükleyemedik.</p><button onClick={reload} className="btn-primary mt-6">Tekrar dene</button></div>
      ) : total === 0 && hits.length > 0 ? null : total === 0 ? (
        <p className="py-20 text-center font-serif text-2xl text-ink/70">Bu seçime uyan bitki yok.</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {list.slice(0, special ? bambooAt : undefined).map((p) => <ProductCard key={p.id} product={p} />)}
          {kitchen && <KitchenCard />}
          {bamboo && <BambooCard />}
          {special && list.slice(bambooAt).map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}

      {!loading && seen.length > 0 && (
        <div className="mt-20 border-t border-ink/10 pt-12">
          <h2 className="h-display text-3xl text-moss">Son baktıklarınız</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {seen.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </section>
  )
}
