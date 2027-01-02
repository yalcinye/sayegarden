import { Link } from 'react-router-dom'
import useTitle, { useNoIndex } from '../lib/useTitle.js'

export default function NotFound() {
  useTitle('Sayfa bulunamadı')
  useNoIndex()
  return (
    <section className="container-x py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="h-display mt-2 text-5xl text-moss">Bu sayfayı bulamadık.</h1>
      <p className="mx-auto mt-4 max-w-md font-ui text-ink/65">Aradığınız bitkiyi birlikte bulalım: dört kısa soruyla size uygun olanı önerelim.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/bitki-bulucu" className="btn-primary">Bitki Bulucu</Link>
        <Link to="/" className="btn border border-ink/20 hover:border-moss">Ana sayfaya dön</Link>
      </div>
    </section>
  )
}
