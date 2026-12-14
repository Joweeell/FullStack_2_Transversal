import { useEffect, useState } from 'react'
import { Routes, Route, Link, Navigate, useParams, useNavigate } from 'react-router-dom'
import { api } from '../../services/api.js'
import { formatCLP } from '../../utils/format.js'

const base = '/admin/productos'

const emptyProduct = {
  code: '',
  name: '',
  description: '',
  price: '',
  discountPercent: 0,
  image: '',
  categoryId: '',
  stock: 0,
  criticalStock: '',
  active: true,
}

function Stock({ product }) {
  return (
    <span className={product.lowStock ? 'stock-warning' : 'stock-normal'}>
      {product.stock} unidades
      {product.lowStock && ' - Stock critico'}
    </span>
  )
}

function ProductList({ onChanged }) {
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setProducts(await api.admin.products())
  }

  useEffect(() => {
    load()
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const archive = async product => {
    if (!window.confirm(`Desactivar ${product.name}?`)) return
    try {
      setError('')
      await api.admin.archiveProduct(product.id)
      await load()
      await onChanged?.()
    } catch (e) {
      setError(e.message)
    }
  }

  const filtered = products.filter(product => {
    const text = `${product.code} ${product.name} ${product.category}`.toLowerCase()
    const matches = text.includes(search.toLowerCase())

    return matches && (
      filter === 'all' ||
      (filter === 'active' && product.active) ||
      (filter === 'inactive' && !product.active) ||
      (filter === 'critical' && product.lowStock)
    )
  })

  return (
    <section className="card admin-section">
      <div className="product-module-heading">
        <h2>Gestion de productos</h2>
        <Link className="button" to={`${base}/nuevo`}>
          + Nuevo producto
        </Link>
      </div>

      {error && <p className="alert show error" role="alert">{error}</p>}

      <div className="product-module-filters">
        <input
          aria-label="Buscar productos"
          placeholder="Buscar por codigo, nombre o categoria"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <select value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">Todos los productos</option>
          <option value="active">Activos</option>
          <option value="inactive">Inactivos</option>
          <option value="critical">Stock critico</option>
        </select>
      </div>

      {loading ? <p>Cargando productos...</p> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Codigo</th>
                <th>Producto</th>
                <th>Categoria</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Stock critico</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(product => (
                <tr key={product.id}>
                  <td>{product.code}</td>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>
  {product.discountPercent > 0 && (
    <><del>{formatCLP(product.originalPrice)}</del><br /></>
  )}
  {formatCLP(product.price)}
  {product.discountPercent > 0 && (
    <span className="offer-badge">-{product.discountPercent}%</span>
  )}
</td>
                  <td><Stock product={product} /></td>
                  <td>{product.criticalStock ?? 'Sin definir'}</td>
                  <td>{product.active ? 'Activo' : 'Inactivo'}</td>
                  <td className="admin-actions">
                    <Link to={`${base}/detalle/${product.id}`}>Ver</Link>
                    <Link to={`${base}/editar/${product.id}`}>Editar</Link>
                    {product.active && (
                      <button type="button" onClick={() => archive(product)}>
                        Desactivar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!filtered.length && <p>No se encontraron productos.</p>}
        </div>
      )}
    </section>
  )
}

function ProductForm({ onChanged }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(emptyProduct)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [loadFailed, setLoadFailed] = useState(false)

  useEffect(() => {
    setLoading(true)
    setLoadFailed(false)
    setError('')

    Promise.all([
      api.admin.categories(),
      id ? api.admin.product(id) : Promise.resolve(null),
    ])
      .then(([categoryList, product]) => {
        setCategories(categoryList)
        setForm(product ? {
          code: product.code || '',
          name: product.name,
          description: product.description || '',
          price: product.originalPrice ?? product.price,
          discountPercent: product.discountPercent ?? 0,
          image: product.image || '',
          categoryId: String(product.categoryId),
          stock: product.stock,
          criticalStock: product.criticalStock ?? '',
          active: product.active,
        } : { ...emptyProduct })
      })
      .catch(e => {
        setError(e.message)
        setLoadFailed(true)
      })
      .finally(() => setLoading(false))
  }, [id])

  const change = (field, value) => {
    setForm(previous => ({ ...previous, [field]: value }))
  }

  const uploadImage = async event => {
    const file = event.target.files?.[0]
    if (!file || uploading) return

    setError('')

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setError('Selecciona una imagen JPG o PNG.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen no puede superar los 5 MB.')
      return
    }

    setUploading(true)

    try {
      const result = await api.admin.uploadImage(file)
      change('image', result.url)
    } catch (e) {
      setError(e.message)
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  const save = async event => {
    event.preventDefault()
    if (saving || uploading) return
    setError('')

    const payload = {
      ...form,
      code: form.code.trim().toUpperCase(),
      name: form.name.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
      price: Number(form.price),
      discountPercent: Number(form.discountPercent),
      categoryId: Number(form.categoryId),
      stock: Number(form.stock),
      criticalStock: form.criticalStock === ''
        ? null
        : Number(form.criticalStock),
    }

    if (!/^[A-Z0-9_-]{3,50}$/.test(payload.code)) {
      setError('El codigo debe tener entre 3 y 50 caracteres validos.')
      return
    }

    if (!payload.name || !payload.categoryId) {
      setError('Completa el nombre y la categoria.')
      return
    }

    if (form.price === '' || !Number.isFinite(payload.price) || payload.price < 0) {
      setError('El precio debe ser mayor o igual a cero.')
      return
    }

    if (form.stock === '' || !Number.isInteger(payload.stock) || payload.stock < 0) {
      setError('El stock debe ser un entero mayor o igual a cero.')
      return
    }

    if (payload.criticalStock !== null &&
        (!Number.isInteger(payload.criticalStock) || payload.criticalStock < 0)) {
      setError('El stock critico debe ser un entero mayor o igual a cero.')
      return
    }

    setSaving(true)

    try {
      if (id) await api.admin.updateProduct(id, payload)
      else await api.admin.createProduct(payload)

      await onChanged?.().catch(() => {})
      navigate(base)
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="card admin-section">
      <div className="product-module-heading">
        <h2>{id ? 'Editar producto' : 'Nuevo producto'}</h2>
        <Link className="button button-outline" to={base}>Volver</Link>
      </div>

      {error && <p className="alert show error" role="alert">{error}</p>}

      {loading ? <p>Cargando...</p> : loadFailed ? null : (
        <form className="admin-form" onSubmit={save}>
          <label>
            Codigo unico
            <input required minLength={3} maxLength={50}
              value={form.code}
              onChange={e => change('code', e.target.value.toUpperCase())} />
          </label>

          <label>
            Nombre
            <input required maxLength={100}
              value={form.name}
              onChange={e => change('name', e.target.value)} />
          </label>

          <label>
            Categoria
            <select required value={form.categoryId}
              onChange={e => change('categoryId', e.target.value)}>
              <option value="">Selecciona una categoria</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Precio (CLP)
            <input required type="number" min="0" max="99999999.99" step="0.01"
              value={form.price}
              onChange={e => change('price', e.target.value)} />
          </label>

          <label>
            Descuento (%)
            <input required type="number" min="0" max="90" step="1"
              value={form.discountPercent}
              onChange={e => change('discountPercent', e.target.value)} />
          </label>

          <label>
            Precio final de venta
            <input readOnly value={formatCLP(
              Number(form.price || 0) *
              (1 - Number(form.discountPercent || 0) / 100)
            )} />
          </label>

          <label>
            Stock
            <input required type="number" min="0" step="1" max="2147483647"
              value={form.stock}
              onChange={e => change('stock', e.target.value)} />
          </label>

          

          

          <label>
            Stock critico (opcional)
            <input type="number" min="0" step="1" max="2147483647"
              value={form.criticalStock}
              onChange={e => change('criticalStock', e.target.value)} />
          </label>

          <label className="admin-form-wide">
            Descripcion (opcional)
            <textarea maxLength={500}
              value={form.description}
              onChange={e => change('description', e.target.value)} />
          </label>

          <div className="admin-form-wide">
            <label>
              Imagen URL (opcional)
              <input
                maxLength={500}
                placeholder="https://ejemplo.com/imagen.jpg"
                value={form.image}
                disabled={uploading || saving}
                onChange={e => change('image', e.target.value)}
              />
            </label>

            <label style={{ marginTop: 16 }}>
              O subir imagen desde el computador
              <input
                type="file"
                accept="image/jpeg,image/png"
                disabled={uploading || saving}
                onChange={uploadImage}
              />
            </label>

            <small>Formatos JPG y PNG. Maximo 5 MB.</small>

            {uploading && <p>Subiendo imagen...</p>}

            {form.image && (
              <button
                type="button"
                className="button button-outline"
                disabled={uploading || saving}
                onClick={() => change('image', '')}
                style={{ marginTop: 12 }}
              >
                Quitar imagen
              </button>
            )}
          </div>

          {form.image && (
            <img className="product-detail-image"
              src={form.image} alt="Vista previa"
              onError={e => {
                e.currentTarget.onerror = null
                e.currentTarget.src = '/images/product-placeholder.svg'
              }} />
          )}

          <label className="admin-checkbox">
            <input type="checkbox" checked={form.active}
              onChange={e => change('active', e.target.checked)} />
            Producto activo
          </label>

          <div className="admin-form-actions">
            <button className="button" disabled={saving || uploading} type="submit">
              {saving ? 'Guardando...' : 'Guardar producto'}
            </button>
            <Link className="button button-outline" to={base}>Cancelar</Link>
          </div>
        </form>
      )}
    </section>
  )
}

export function ProductDetail({ seller = false }) {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setProduct(null)
    setError('')
    const request = seller ? api.seller.product : api.admin.product
    request(id).then(setProduct).catch(e => setError(e.message))
  }, [id, seller])

  return (
    <section className="card admin-section">
      <div className="product-module-heading">
        <h2>Detalle del producto</h2>
        <Link className="button button-outline" to={seller ? '/vendedor' : base}>
          Volver
        </Link>
      </div>

      {error ? <p role="alert">{error}</p> : !product ? <p>Cargando...</p> : (
        <div className="product-detail-grid">
          <img className="product-detail-image"
            src={product.image || '/images/product-placeholder.svg'}
            alt={product.name}
            onError={e => {
              if (!e.currentTarget.src.endsWith('/images/product-placeholder.svg'))
                e.currentTarget.src = '/images/product-placeholder.svg'
            }} />

          <div>
            <h2>{product.name}</h2>
            <p><strong>Codigo:</strong> {product.code}</p>
            <p><strong>Categoria:</strong> {product.category}</p>
            <p><strong>Precio original:</strong> {formatCLP(product.originalPrice ?? product.price)}</p>
<p><strong>Descuento:</strong> {product.discountPercent ?? 0}%</p>
<p><strong>Precio final:</strong> {formatCLP(product.price)}</p>
            <p><strong>Stock:</strong> <Stock product={product} /></p>
            <p><strong>Stock critico:</strong> {product.criticalStock ?? 'Sin definir'}</p>
            <p><strong>Estado:</strong> {product.active ? 'Activo' : 'Inactivo'}</p>
            <p>{product.description || 'Sin descripcion'}</p>

            {!seller && (
              <Link className="button" to={`${base}/editar/${product.id}`}>
                Editar producto
              </Link>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

export default function Products({ onChanged }) {
  return (
    <Routes>
      <Route index element={<ProductList onChanged={onChanged} />} />
      <Route path="nuevo" element={<ProductForm onChanged={onChanged} />} />
      <Route path="editar/:id" element={<ProductForm onChanged={onChanged} />} />
      <Route path="detalle/:id" element={<ProductDetail />} />
      <Route path="*" element={<Navigate to={base} replace />} />
    </Routes>
  )
}