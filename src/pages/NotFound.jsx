import { Link } from 'react-router-dom'
import useTitle from '../lib/useTitle.js'

export default function NotFound() {
  useTitle('Sayfa bulunamadı')
  return (
    <section className="container-x py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="h-display mt-2 text-5xl text-moss">Bu sayfayı bulamadık.</h1>
      <Link to="/" className="btn-primary mt-8">Ana sayfaya dön</Link>
    </section>
  )
}
