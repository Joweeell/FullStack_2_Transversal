import { useEffect, useState } from 'react'
import { PageHeading, ProductGrid } from './Shared.jsx'
import { api } from '../services/api.js'

export default function Ofertas({ onAdd }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    api.offers()
      .then(data => { if (active) setProducts(data) })
      .catch(e => { if (active) setError(e.message) })
      .finally(() => { if (active) setLoading(false) })

    return () => { active = false }
  }, [])

  return (
    <main>
      <PageHeading title="Ofertas especiales" current="Ofertas" />

      <section className="section">
        <div className="container">
          <div className="offers-banner">
            <h2>Tus sabores favoritos a un mejor precio</h2>
            <p>Descubre nuestras promociones disponibles.</p>
          </div>

          {error ? (
            <p className="alert show error" role="alert">{error}</p>
          ) : loading ? (
            <p>Cargando ofertas...</p>
          ) : products.length ? (
            <ProductGrid products={products} onAdd={onAdd} />
          ) : (
            <p>Actualmente no hay ofertas disponibles.</p>
          )}
        </div>
      </section>
    </main>
  )
}