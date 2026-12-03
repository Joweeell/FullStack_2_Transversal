import { useCallback, useEffect, useState } from 'react'
import { api } from '../services/api.js'
import { formatCLP } from '../utils/format.js'

const emptyProduct = {
  name: '',
  description: '',
  price: '',
  image: '',
  categoryId: '',
  stock: 0,
  active: true,
}

const emptyCategory = { name: '', description: '' }
const orderStatuses = ['PENDING', 'CONFIRMED', 'PREPARING', 'DELIVERED', 'CANCELLED']

export default function Admin({ user, onLogout }) {
  const [dashboard, setDashboard] = useState(null)
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [users, setUsers] = useState([])
  const [orders, setOrders] = useState([])
  const [productForm, setProductForm] = useState(emptyProduct)
  const [categoryForm, setCategoryForm] = useState(emptyCategory)
  const [editingProduct, setEditingProduct] = useState(null)
  const [editingCategory, setEditingCategory] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const fetchData = useCallback(() => Promise.all([
      api.admin.dashboard(),
      api.admin.products(),
      api.admin.categories(),
      api.admin.users(),
      api.admin.orders(),
  ]), [])

  const applyData = useCallback(([stats, productList, categoryList, userList, orderList]) => {
    setDashboard(stats)
    setProducts(productList)
    setCategories(categoryList)
    setUsers(userList)
    setOrders(orderList)
    setError('')
  }, [])

  const loadData = async () => applyData(await fetchData())

  useEffect(() => {
    let active = true
    fetchData()
      .then((data) => {
        if (active) applyData(data)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [applyData, fetchData])

  const saveProduct = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    const payload = {
      ...productForm,
      price: Number(productForm.price),
      categoryId: Number(productForm.categoryId),
      stock: Number(productForm.stock),
    }
    try {
      if (editingProduct) await api.admin.updateProduct(editingProduct, payload)
      else await api.admin.createProduct(payload)
      setProductForm(emptyProduct)
      setEditingProduct(null)
      setNotice(editingProduct ? 'Producto actualizado.' : 'Producto creado.')
      await loadData()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const editProduct = (product) => {
    setEditingProduct(product.id)
    setProductForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      image: product.image,
      categoryId: String(product.categoryId),
      stock: product.stock,
      active: product.active,
    })
    document.getElementById('productos')?.scrollIntoView({ behavior: 'smooth' })
  }

  const archiveProduct = async (product) => {
    if (!window.confirm(`¿Desactivar "${product.name}"?`)) return
    try {
      await api.admin.archiveProduct(product.id)
      setNotice('Producto desactivado; se conserva en pedidos anteriores.')
      await loadData()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const saveCategory = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    try {
      if (editingCategory) await api.admin.updateCategory(editingCategory, categoryForm)
      else await api.admin.createCategory(categoryForm)
      setCategoryForm(emptyCategory)
      setEditingCategory(null)
      setNotice(editingCategory ? 'Categoría actualizada.' : 'Categoría creada.')
      await loadData()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const deleteCategory = async (category) => {
    if (!window.confirm(`¿Eliminar la categoría "${category.name}"?`)) return
    try {
      await api.admin.deleteCategory(category.id)
      setNotice('Categoría eliminada.')
      await loadData()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const updateUser = async (account, changes) => {
    try {
      await api.admin.updateUser(account.id, {
        role: changes.role ?? account.role,
        enabled: changes.enabled ?? account.enabled,
      })
      setNotice('Permisos de usuario actualizados.')
      await loadData()
    } catch (requestError) {
      setError(requestError.message)
      await loadData().catch((loadError) => setError(loadError.message))
    }
  }

  const disableUser = async (account) => {
    if (!window.confirm(`¿Desactivar la cuenta de ${account.email}?`)) return
    try {
      await api.admin.disableUser(account.id)
      setNotice('Cuenta desactivada.')
      await loadData()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const updateOrder = async (orderId, status) => {
    try {
      await api.admin.updateOrderStatus(orderId, status)
      setNotice(`Pedido #${orderId} actualizado.`)
      await loadData()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const logout = async () => {
    if (await onLogout()) window.location.assign('/')
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2>Mil Sabores</h2>
        <p>Sesión: {user.name}</p>
        <nav aria-label="Administración">
          <a className="active" href="#resumen">Resumen</a>
          <a href="#pedidos">Pedidos</a>
          <a href="#productos">Productos</a>
          <a href="#categorias">Categorías</a>
          <a href="#usuarios">Usuarios</a>
          <a href="/">Ver tienda</a>
        </nav>
        <button type="button" className="button button-outline" onClick={logout}>Cerrar sesión</button>
      </aside>
      <main className="admin-main">
        <h1>Panel administrativo</h1>
        {error && <div className="alert show error" role="alert">{error}</div>}
        {notice && <div className="alert show" role="status">{notice}</div>}
        {loading ? <p>Cargando administración...</p> : (
          <>
            <section id="resumen" className="stats">
              <div className="stat"><span>Ventas del mes</span><strong>{formatCLP(dashboard?.monthlySales || 0)}</strong></div>
              <div className="stat"><span>Pedidos</span><strong>{dashboard?.orders ?? 0}</strong></div>
              <div className="stat"><span>Productos activos</span><strong>{dashboard?.activeProducts ?? 0}</strong></div>
              <div className="stat"><span>Usuarios</span><strong>{dashboard?.customers ?? 0}</strong></div>
            </section>

            <section className="card admin-section" id="pedidos">
              <h2>Pedidos</h2>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>N.º</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Estado</th><th>Entrega</th></tr></thead>
                  <tbody>{orders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>{order.customerName}<br />{order.customerEmail}</td>
                      <td>{new Date(order.createdAt).toLocaleDateString('es-CL')}</td>
                      <td>{formatCLP(order.total)}</td>
                      <td>
                        <select aria-label={`Estado del pedido ${order.id}`} value={order.status} onChange={(event) => updateOrder(order.id, event.target.value)}>
                          {orderStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                        </select>
                      </td>
                      <td>{order.shippingAddress}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
              {orders.length === 0 && <p>No hay pedidos todavía.</p>}
            </section>

            <section className="card admin-section" id="productos">
              <h2>{editingProduct ? 'Editar producto' : 'Crear producto'}</h2>
              <form className="admin-form" onSubmit={saveProduct}>
                <label>Nombre<input required maxLength={100} value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} /></label>
                <label>Categoría<select required value={productForm.categoryId} onChange={(event) => setProductForm({ ...productForm, categoryId: event.target.value })}>
                  <option value="">Selecciona una categoría</option>
                  {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select></label>
                <label>Precio (CLP)<input required type="number" min="1" step="1" value={productForm.price} onChange={(event) => setProductForm({ ...productForm, price: event.target.value })} /></label>
                <label>Stock<input required type="number" min="0" step="1" value={productForm.stock} onChange={(event) => setProductForm({ ...productForm, stock: event.target.value })} /></label>
                <label className="admin-form-wide">Descripción<textarea required maxLength={500} value={productForm.description} onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} /></label>
                <label className="admin-form-wide">URL de imagen<input required type="url" maxLength={500} value={productForm.image} onChange={(event) => setProductForm({ ...productForm, image: event.target.value })} /></label>
                <label className="admin-checkbox"><input type="checkbox" checked={productForm.active} onChange={(event) => setProductForm({ ...productForm, active: event.target.checked })} /> Producto activo</label>
                <div className="admin-form-actions">
                  <button className="button" type="submit">{editingProduct ? 'Guardar cambios' : 'Crear producto'}</button>
                  {editingProduct && <button className="button button-outline" type="button" onClick={() => { setEditingProduct(null); setProductForm(emptyProduct) }}>Cancelar</button>}
                </div>
              </form>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Estado</th><th>Acciones</th></tr></thead>
                  <tbody>{products.map((product) => (
                    <tr key={product.id}>
                      <td>{product.name}</td><td>{product.category}</td><td>{formatCLP(product.price)}</td><td>{product.stock}</td><td>{product.active ? 'Activo' : 'Inactivo'}</td>
                      <td className="admin-actions"><button type="button" onClick={() => editProduct(product)}>Editar</button>{product.active && <button type="button" onClick={() => archiveProduct(product)}>Desactivar</button>}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </section>

            <section className="card admin-section" id="categorias">
              <h2>{editingCategory ? 'Editar categoría' : 'Crear categoría'}</h2>
              <form className="admin-form admin-form-category" onSubmit={saveCategory}>
                <label>Nombre<input required maxLength={80} value={categoryForm.name} onChange={(event) => setCategoryForm({ ...categoryForm, name: event.target.value })} /></label>
                <label>Descripción<input maxLength={300} value={categoryForm.description} onChange={(event) => setCategoryForm({ ...categoryForm, description: event.target.value })} /></label>
                <div className="admin-form-actions">
                  <button className="button" type="submit">{editingCategory ? 'Guardar cambios' : 'Crear categoría'}</button>
                  {editingCategory && <button className="button button-outline" type="button" onClick={() => { setEditingCategory(null); setCategoryForm(emptyCategory) }}>Cancelar</button>}
                </div>
              </form>
              <ul className="admin-list">{categories.map((category) => (
                <li key={category.id}>
                  <span><strong>{category.name}</strong> {category.description}</span>
                  <span className="admin-actions">
                    <button type="button" onClick={() => { setEditingCategory(category.id); setCategoryForm({ name: category.name, description: category.description || '' }) }}>Editar</button>
                    <button type="button" onClick={() => deleteCategory(category)}>Eliminar</button>
                  </span>
                </li>
              ))}</ul>
            </section>

            <section className="card admin-section" id="usuarios">
              <h2>Usuarios y roles</h2>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th>Acción</th></tr></thead>
                  <tbody>{users.map((account) => (
                    <tr key={account.id}>
                      <td>{account.name} {account.lastname}</td><td>{account.email}</td>
                      <td><select value={account.role} disabled={!account.enabled} aria-label={`Rol de ${account.email}`} onChange={(event) => updateUser(account, { role: event.target.value })}>
                        <option value="CUSTOMER">Cliente</option><option value="SELLER">Vendedor</option><option value="ADMIN">Administrador</option>
                      </select></td>
                      <td>{account.enabled ? 'Activo' : 'Desactivado'}</td>
                      <td>
                        {account.enabled && account.id !== user.id
                          ? <button type="button" onClick={() => disableUser(account)}>Desactivar</button>
                          : !account.enabled && <button type="button" onClick={() => updateUser(account, { enabled: true })}>Reactivar</button>}
                      </td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  )
}
