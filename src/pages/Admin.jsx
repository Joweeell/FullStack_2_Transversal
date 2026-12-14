import Messages from './admin/Messages.jsx'
import Categories from './admin/Categories.jsx'
import { orderStatusLabel } from '../utils/orderStatus.js'
import Products from './admin/Products.jsx'
import Users from './admin/Users.jsx'
import { NavLink, Routes, Route, Navigate } from 'react-router-dom'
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
    await onLogout()
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2>Mil Sabores</h2>
        <p>Sesión: {user.name}</p>
        <nav aria-label="Administración">
          <NavLink end to="/admin">Resumen</NavLink>
          <NavLink to="/admin/pedidos">Pedidos</NavLink>
          <NavLink to="/admin/productos">Productos</NavLink>
          <NavLink to="/admin/categorias">Categorías</NavLink>
          <NavLink to="/admin/usuarios">Usuarios</NavLink>
          <NavLink to="/admin/mensajes">Mensajes</NavLink>
          <NavLink to="/">Ver tienda</NavLink>
        </nav>
        <button type="button" className="button button-outline" onClick={logout}>Cerrar sesión</button>
      </aside>
      <main className="admin-main">
        <h1>Panel administrativo</h1>
        {error && <div className="alert show error" role="alert">{error}</div>}
        {notice && <div className="alert show" role="status">{notice}</div>}
        {loading ? <p>Cargando administración...</p> : (
          <>
            <Routes><Route index element={<section id="resumen" className="stats">
              <div className="stat"><span>Ventas del mes</span><strong>{formatCLP(dashboard?.monthlySales || 0)}</strong></div>
              <div className="stat"><span>Pedidos</span><strong>{dashboard?.orders ?? 0}</strong></div>
              <div className="stat"><span>Productos activos</span><strong>{dashboard?.activeProducts ?? 0}</strong></div>
              <div className="stat"><span>Usuarios</span><strong>{dashboard?.customers ?? 0}</strong></div>
            </section>} />

            <Route path="pedidos" element={<section className="card admin-section" id="pedidos">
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
                          {orderStatuses.map((status) => <option key={status} value={status}>{orderStatusLabel(status)}</option>)}
                        </select>
                      </td>
                      <td>{order.shippingAddress}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
              {orders.length === 0 && <p>No hay pedidos todavía.</p>}
            </section>} />

            <Route path="productos/*" element={<Products onChanged={loadData} />} />

            <Route path="categorias/*" element={<Categories onChanged={loadData} />} />

            <Route path="mensajes" element={<Messages />} />
            <Route path="usuarios/*" element={<Users currentUser={user} />} /><Route path="*" element={<Navigate to="/admin" replace />} /></Routes>
          </>
        )}
      </main>
    </div>
  )
}
