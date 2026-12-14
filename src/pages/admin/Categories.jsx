import { useState, useEffect } from 'react'
import { Routes, Route, Link, useParams, useNavigate } from 'react-router-dom'
import { api } from '../../services/api.js'

const base = '/admin/categorias'

function CategoryList({ onChanged }) {
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = async () => {
    try {
      setCategories(await api.admin.categories())
    } catch (e) {
      setError(e.message)
    }
  }

  useEffect(() => { load() }, [])

  const remove = async category => {
    if (!window.confirm(`Eliminar ${category.name}?`)) return

    setError('')
    setNotice('')

    try {
      await api.admin.deleteCategory(category.id)
      await load()
      await onChanged?.()
      setNotice('Categoría eliminada correctamente.')
    } catch (e) {
      setError(e.message)
    }
  }

  const filtered = categories.filter(category =>
    `${category.name} ${category.description || ''}`
      .toLowerCase().includes(search.toLowerCase())
  )

  return (
    <section className="card admin-section">
      <div className="admin-section-heading">
        <h2>Gestión de categorías</h2>
        <Link className="button" to={`${base}/nueva`}>
          Nueva categoría
        </Link>
      </div>

      {error && <p className="alert show error" role="alert">{error}</p>}
      {notice && <p className="alert show" role="status">{notice}</p>}

      <input type="search" placeholder="Buscar categoría"
        aria-label="Buscar categoría"
        value={search} onChange={e => setSearch(e.target.value)} />

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th><th>Nombre</th>
              <th>Descripción</th><th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(category => (
              <tr key={category.id}>
                <td>{category.id}</td>
                <td>{category.name}</td>
                <td>{category.description || 'Sin descripción'}</td>
                <td>
                  <div className="admin-actions">
                    <Link to={`${base}/detalle/${category.id}`}>Ver</Link>
                    <Link to={`${base}/editar/${category.id}`}>Editar</Link>
                    <button type="button" onClick={() => remove(category)}>
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!filtered.length && <p>No se encontraron categorías.</p>}
    </section>
  )
}

function CategoryForm({ onChanged }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', description: '' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [ready, setReady] = useState(!id)

  useEffect(() => {
    if (!id) return

    api.admin.categories().then(categories => {
      const category = categories.find(c => String(c.id) === id)

      if (!category) throw new Error('Categoría no encontrada.')

      setForm({
        name: category.name,
        description: category.description || ''
      })
      setReady(true)
    }).catch(e => setError(e.message))
  }, [id])

  const submit = async event => {
    event.preventDefault()
    if (saving) return

    setError('')

    if (!form.name.trim()) {
      setError('Ingresa un nombre válido.')
      return
    }

    setSaving(true)

    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim()
      }

      const categories = await api.admin.categories()

      if (categories.some(c =>
        String(c.id) !== id &&
        c.name.toLowerCase() === payload.name.toLowerCase()
      )) {
        throw new Error('Ya existe una categoría con ese nombre.')
      }

      if (id) await api.admin.updateCategory(id, payload)
      else await api.admin.createCategory(payload)

      await onChanged?.()
      navigate(base)
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="card admin-section">
      <h2>{id ? 'Editar categoría' : 'Nueva categoría'}</h2>

      {error && <p className="alert show error" role="alert">{error}</p>}

      {ready && (
        <form className="registration-form" onSubmit={submit}>
          <label>Nombre
            <input required maxLength={80} value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} />
          </label>

          <label>Descripción
            <input maxLength={300} value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })} />
          </label>

          <div className="registration-wide admin-actions">
            <button className="button" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar categoría'}
            </button>
            <Link className="button button-outline" to={base}>Cancelar</Link>
          </div>
        </form>
      )}
    </section>
  )
}

function CategoryDetail() {
  const { id } = useParams()
  const [category, setCategory] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.admin.categories().then(categories => {
      const item = categories.find(c => String(c.id) === id)
      if (!item) throw new Error('Categoría no encontrada.')
      setCategory(item)
    }).catch(e => setError(e.message))
  }, [id])

  return (
    <section className="card admin-section">
      <h2>Detalle de categoría</h2>

      {error && <p role="alert">{error}</p>}

      {category && (
        <>
          <p><strong>ID:</strong> {category.id}</p>
          <p><strong>Nombre:</strong> {category.name}</p>
          <p><strong>Descripción:</strong> {category.description || 'Sin descripción'}</p>
          <Link className="button" to={`${base}/editar/${id}`}>Editar</Link>
        </>
      )}

      <Link className="button button-outline" to={base}>Volver</Link>
    </section>
  )
}

export default function Categories({ onChanged }) {
  return (
    <Routes>
      <Route index element={<CategoryList onChanged={onChanged} />} />
      <Route path="nueva" element={<CategoryForm onChanged={onChanged} />} />
      <Route path="editar/:id" element={<CategoryForm onChanged={onChanged} />} />
      <Route path="detalle/:id" element={<CategoryDetail />} />
    </Routes>
  )
}