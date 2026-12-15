import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from './lib/supabase.js'
import { products as fallback, tempPhoto } from './data/products.js'
import { polish } from './data/productTexts.js'

const ProductsContext = createContext(null)

export const PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 4"><rect width="4" height="4" fill="#F4F6F4"/></svg>')

export function toProduct(row) {
  const gallery = [...(row.product_images || [])].sort((a, b) => a.sort - b.sort || a.id - b.id).map((i) => i.url)
  const temp = gallery.length ? null : tempPhoto(row.slug)
  const cover = gallery[0] || temp?.url || PLACEHOLDER
  return {
    id: row.id, slug: row.slug, name: row.name, latin: row.latin, price: row.price, size: row.size,
    light: row.light, water: row.water, blurb: polish(row.blurb), about: polish(row.about), bio: polish(row.bio), lightInfo: polish(row.light_info), badge: row.badge,
    // Her bitki hediye edilebilir: hepsi Hediyelik bölümünde de görünür.
    categories: [...new Set([...(row.categories || []), 'hediye'])],
    active: row.active,
    image: cover, gallery: gallery.length ? gallery : [cover], photoCredit: temp?.credit,
  }
}

// Son görülen ürün listesi: tekrar gelen ziyaretçi ürünleri beklemeden görür, liste arkada tazelenir.
const CACHE = 'saye-products'
const readCache = () => {
  try { return JSON.parse(localStorage.getItem(CACHE))?.map(toProduct) || [] } catch { return [] }
}

export const PRODUCT_SELECT = '*, product_images(id, url, path, sort)'

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState(() => (supabase ? readCache() : fallback))
  const [loading, setLoading] = useState(Boolean(supabase) && products.length === 0)
  const [failed, setFailed] = useState(false)

  const [fresh, setFresh] = useState(!supabase)

  const reload = useCallback(async () => {
    if (!supabase) return
    const { data, error } = await supabase.from('products').select(PRODUCT_SELECT).eq('active', true).order('sort').order('id')
    if (error) {
      console.error('Ürünler yüklenemedi:', error.message)
    } else {
      setProducts(data.map(toProduct))
      try { localStorage.setItem(CACHE, JSON.stringify(data)) } catch { /* yoksay */ }
    }
    setFailed(Boolean(error))
    setFresh(true)
    setLoading(false)
  }, [])

  useEffect(() => { reload() }, [reload])

  return <ProductsContext.Provider value={{ products, loading, fresh, failed, reload }}>{children}</ProductsContext.Provider>
}

export const useProducts = () => useContext(ProductsContext)
