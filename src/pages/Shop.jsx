import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import GiftCardArt from '../components/GiftCardArt.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { categories, sizes } from '../data/products.js'
import { useProducts } from '../products.jsx'
import useTitle from '../lib/useTitle.js'
import { Search } from '../components/Icons.jsx'

const sorts = { onerilen: 'Önerilen', artan: 'Fiyat: düşükten yükseğe', azalan: 'Fiyat: yüksekten düşüğe' }
// Türkçe harfsiz yazılan aramalar da eşleşsin: "pasa kilici" → Paşa Kılıcı
const lower = (s) => (s || '').toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i')

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const { products, loading, failed, reload } = useProducts()
  const cat = params.get('kategori') || ''
  const size = sizes.includes(params.get('boyut')) ? params.get('boyut') : ''
  const query = params.get('ara') || ''
  const searching = params.has('ara')
  const input = useRef(null)
  useEffect(() => { if (searching) input.current.focus() }, [searching])
  const [sort, setSort] = useState('onerilen')

  const list = useMemo(() => {
    let r = products.filter((p) => (!cat || p.categories.includes(cat)) && (!size || p.size === size) && lower(`${p.name} ${p.latin}`).includes(lower(query.trim())))
    if (sort === 'artan') r = [...r].sort((a, b) => a.price - b.price)
    if (sort === 'azalan') r = [...r].sort((a, b) => b.price - a.price)
    return r
  }, [products, cat, size, sort, query])

  const title = categories.find((c) => c.id === cat)?.name || (size ? `${size} Bitkiler` : 'Tüm Bitkiler')
  useTitle(title)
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
        <label className="flex w-full items-center gap-3 border-b border-ink/30 pb-2 focus-within:border-moss sm:w-72">
          <Search width={18} height={18} strokeWidth={1.5} className="text-ink/60" />
          <input ref={input} type="search" value={query} onChange={(e) => setFilter('ara', e.target.value)} placeholder="Bitki ara" aria-label="Bitki ara" className="w-full bg-transparent font-ui text-base focus:outline-none" />
        </label>
      </div>

      <div className="no-scrollbar -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
        <button className={chip(!cat && !size && !query)} onClick={() => setParams({})}>Tümü</button>
        {sizes.map((s) => <button key={s} className={chip(size === s)} onClick={() => setFilter('boyut', size === s ? '' : s)}>{s}</button>)}
        {categories.filter((c) => c.id !== 'buyuk' || cat === 'buyuk').map((c) => <button key={c.id} className={chip(cat === c.id)} onClick={() => setFilter('kategori', cat === c.id ? '' : c.id)}>{c.name}</button>)}
      </div>

      {cat === 'hediye' && (
        <Link to="/hediye-karti" className="mt-8 flex items-center gap-5 rounded-lg bg-sand p-5 transition-colors hover:bg-mint sm:gap-8 sm:p-6">
          <span className="w-24 shrink-0 sm:w-36"><GiftCardArt design="orman" small /></span>
          <span><span className="block font-serif text-2xl leading-tight sm:text-3xl">Karar veremediniz mi?</span><span className="mt-1 block font-ui text-sm text-ink/75">Hediye kartı gönderin, bitkisini kendisi seçsin.</span></span>
        </Link>
      )}

      <div className="mt-8 flex items-center justify-between gap-4 font-ui text-sm">
        <span className="text-ink/60">{loading ? '' : `${list.length} bitki`}</span>
        <label className="flex items-center gap-2">
          <span className="text-ink/60">Sırala:</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-md border border-ink/15 bg-transparent px-3 py-1.5 focus:outline-none">
            {Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </div>

      {loading ? (
        <p className="py-20 text-center font-ui text-ink/50">Bitkiler yükleniyor…</p>
      ) : failed && products.length === 0 ? (
        <div className="py-20 text-center"><p className="font-serif text-2xl">Bitkileri şu an yükleyemedik.</p><button onClick={reload} className="btn-primary mt-6">Tekrar dene</button></div>
      ) : list.length === 0 ? (
        <p className="py-20 text-center font-serif text-2xl text-ink/70">Bu seçime uyan bitki yok.</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {list.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </section>
  )
}
