import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard.jsx'
import { categories } from '../data/products.js'
import { useProducts } from '../products.jsx'

const sizes = ['Küçük', 'Orta', 'Büyük']
const sorts = { onerilen: 'Önerilen', artan: 'Fiyat: düşükten yükseğe', azalan: 'Fiyat: yüksekten düşüğe', puan: 'En yüksek puan' }

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const { products, loading } = useProducts()
  const cat = params.get('kategori') || ''
  const size = params.get('boyut') || ''
  const [sort, setSort] = useState('onerilen')

  const list = useMemo(() => {
    let r = products.filter((p) => (!cat || p.categories.includes(cat)) && (!size || p.size === size))
    if (sort === 'artan') r = [...r].sort((a, b) => a.price - b.price)
    if (sort === 'azalan') r = [...r].sort((a, b) => b.price - a.price)
    if (sort === 'puan') r = [...r].sort((a, b) => b.rating - a.rating)
    return r
  }, [products, cat, size, sort])

  const title = categories.find((c) => c.id === cat)?.name || (size ? `${size} Bitkiler` : 'Tüm Bitkiler')
  const setFilter = (key, value) => {
    const next = new URLSearchParams(params)
    value ? next.set(key, value) : next.delete(key)
    setParams(next)
  }
  const chip = (active) => `shrink-0 rounded-full px-4 py-1.5 font-ui text-sm transition-colors ${active ? 'bg-mint text-moss-dark' : 'bg-white text-ink/75 ring-1 ring-ink/10 hover:ring-ink/30'}`

  return (
    <section className="container-x py-10 lg:py-14">
      <h1 className="section-title">{title}</h1>

      <div className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
        <button className={chip(!cat && !size)} onClick={() => setParams({})}>Tümü</button>
        {sizes.map((s) => <button key={s} className={chip(size === s)} onClick={() => setFilter('boyut', size === s ? '' : s)}>{s}</button>)}
        {categories.map((c) => <button key={c.id} className={chip(cat === c.id)} onClick={() => setFilter('kategori', cat === c.id ? '' : c.id)}>{c.name}</button>)}
      </div>

      <div className="mt-8 flex items-center justify-between gap-4 font-ui text-sm">
        <span className="text-ink/60">{loading ? '' : `${list.length} bitki`}</span>
        <label className="flex items-center gap-2">
          <span className="text-ink/60">Sırala:</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-md border border-ink/15 bg-white px-3 py-1.5 focus:outline-none">
            {Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </div>

      {loading ? (
        <p className="py-20 text-center font-ui text-ink/50">Bitkiler yükleniyor…</p>
      ) : list.length === 0 ? (
        <p className="py-20 text-center text-2xl text-ink/60">Bu filtrelere uyan bitki yok.</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-8">
          {list.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </section>
  )
}
