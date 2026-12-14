import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageHeading, ProductGrid } from './Shared.jsx'
import { api } from '../services/api.js'
import { formatCLP } from '../utils/format.js'

const normalize = value => String(value ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()

export default function Productos({ products, onAdd }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [available, setAvailable] = useState(false)
  const [sort, setSort] = useState('default')

  const categories = [...new Set(products.map(p => p.category))]
    .filter(Boolean).sort()

  const filtered = products.filter(p =>
    p.active &&
    normalize(`${p.code} ${p.name} ${p.description} ${p.category}`)
      .includes(normalize(search)) &&
    (!category || p.category === category) &&
    (!available || p.stock > 0)
  )

  if (sort === 'asc') filtered.sort((a, b) => a.price - b.price)
  if (sort === 'desc') filtered.sort((a, b) => b.price - a.price)
  if (sort === 'name') filtered.sort((a, b) => a.name.localeCompare(b.name))

  return (
    <main>
      <PageHeading title="Nuestro catálogo" current="Productos" />

      <section className="section">
        <div className="container two-columns">
          <aside className="filter-panel catalog-filters">
            <h3>Filtrar productos</h3>

            <label htmlFor="catalog-search">Buscar</label>
            <input id="catalog-search" type="search"
              placeholder="Nombre, código o descripción"
              value={search}
              onChange={e => setSearch(e.target.value)} />

            <label htmlFor="catalog-category">Categoría</label>
            <select id="catalog-category" value={category}
              onChange={e => setCategory(e.target.value)}>
              <option value="">Todas las categorías</option>
              {categories.map(c => <option key={c}>{c}</option>)}
            </select>

            <label htmlFor="catalog-sort">Ordenar por</label>
            <select id="catalog-sort" value={sort}
              onChange={e => setSort(e.target.value)}>
              <option value="default">Predeterminado</option>
              <option value="asc">Menor precio</option>
              <option value="desc">Mayor precio</option>
              <option value="name">Nombre A-Z</option>
            </select>

            <label className="catalog-checkbox">
              <input type="checkbox" checked={available}
                onChange={e => setAvailable(e.target.checked)} />
              Solo disponibles
            </label>

            <button className="button button-outline" type="button"
              onClick={() => {
                setSearch('')
                setCategory('')
                setAvailable(false)
                setSort('default')
              }}>
              Limpiar filtros
            </button>
          </aside>

          <div>
            <p>{filtered.length} productos encontrados</p>
            <ProductGrid products={filtered} onAdd={onAdd} />
          </div>
        </div>
      </section>
    </main>
  )
}

export function PublicProductDetail({ onAdd }) {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    setProduct(null)
    setError('')
    setMessage('')

    api.product(id)
      .then(data => { if (active) setProduct(data) })
      .catch(e => { if (active) setError(e.message) })

    return () => { active = false }
  }, [id])

  return (
    <main>
      <PageHeading title={product?.name || 'Detalle del producto'}
        current="Detalle" />

      <section className="section">
        <div className="container">
          <Link className="button button-outline" to="/productos">
            Volver al catálogo
          </Link>

          {error ? (
            <p className="alert show error" role="alert">{error}</p>
          ) : !product ? <p>Cargando producto...</p> : (
            <div className="card public-product-detail">
              <img
                src={product.image || '/images/product-placeholder.svg'}
                alt={product.name}
                onError={e => {
                  if (!e.currentTarget.src.endsWith('/images/product-placeholder.svg'))
                    e.currentTarget.src = '/images/product-placeholder.svg'
                }}
              />

              <div>
                <span className="product-category">{product.category}</span>
                <h2>{product.name}</h2>
                <p>Código: {product.code}</p>
                {product.discountPercent > 0 && (
  <div>
    <del>{formatCLP(product.originalPrice)}</del>
    <span className="offer-badge">-{product.discountPercent}%</span>
  </div>
)}
<h3 className="product-price">{formatCLP(product.price)}</h3>
                <p>{product.description || 'Sin descripción adicional.'}</p>

                <p className={product.stock > 0 ? 'stock-normal' : 'stock-warning'}>
                  {product.stock > 0
                    ? `${product.stock} unidades disponibles`
                    : 'Producto agotado'}
                </p>

                <button className="button" type="button"
                  disabled={!product.active || product.stock < 1}
                  onClick={() => {
                    onAdd(product)
                    setMessage('Carrito actualizado.')
                  }}>
                  Añadir al carrito
                </button>

                {message && (
                  <div className="mt-3" role="status">
                    <p>{message}</p>
                    <Link to="/carrito">Ver mi carrito</Link>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}