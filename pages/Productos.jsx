import { useState } from 'react'
import { PageHeading, ProductGrid } from './Shared.jsx'

export default function Productos({ products, onAdd }) {
  const [search, setSearch] = useState('')
  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(search.toLowerCase()))

  return (
    <main>
      <PageHeading title="Nuestro catálogo" current="Productos" />
      <section className="section">
        <div className="container two-columns">
          <aside className="filter-panel">
            <h3>Buscar productos</h3>
            <label htmlFor="catalog-search">Nombre o descripción</label>
            <input
              id="catalog-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Ej.: chocolate"
            />
          </aside>
          <ProductGrid products={filteredProducts} onAdd={onAdd} />
        </div>
      </section>
    </main>
  )
}
