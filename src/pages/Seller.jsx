import { useEffect, useState } from 'react'
import { api } from '../services/api.js'
import { formatCLP } from '../utils/format.js'

export default function Seller({ user, onLogout }) {
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.seller.products(), api.seller.orders()])
      .then(([productList, orderList]) => {
        setProducts(productList)
        setOrders(orderList)
      })
      .catch((requestError) => setError(requestError.message))
  }, [])

  const showOrder = async (id) => {
    setError('')
    try {
      setSelectedOrder(await api.seller.order(id))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const logout = async () => {
    if (await onLogout()) window.location.assign('/')
  }

  return (
    <main className="seller-page">
      <header className="seller-header">
        <div><h1>Panel de vendedor</h1><p>Sesión: {user.name}</p></div>
        <div className="admin-actions"><a className="button button-outline" href="/">Ver tienda</a><button type="button" className="button" onClick={logout}>Cerrar sesión</button></div>
      </header>
      {error && <div className="alert show error" role="alert">{error}</div>}
      <section className="card admin-section">
        <h2>Productos disponibles</h2>
        <div className="table-wrap">
          <table><thead><tr><th>Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th></tr></thead>
            <tbody>{products.map((product) => <tr key={product.id}><td>{product.name}</td><td>{product.category}</td><td>{formatCLP(product.price)}</td><td>{product.stock}</td></tr>)}</tbody>
          </table>
        </div>
      </section>
      <section className="card admin-section">
        <h2>Pedidos</h2>
        <div className="table-wrap">
          <table><thead><tr><th>N.º</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Estado</th><th>Detalle</th></tr></thead>
            <tbody>{orders.map((order) => (
              <tr key={order.id}>
                <td>#{order.id}</td><td>{order.customerName}</td><td>{new Date(order.createdAt).toLocaleDateString('es-CL')}</td>
                <td>{formatCLP(order.total)}</td><td>{order.status}</td><td><button type="button" onClick={() => showOrder(order.id)}>Ver</button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        {orders.length === 0 && <p>No hay pedidos todavía.</p>}
      </section>
      {selectedOrder && (
        <section className="card admin-section" aria-live="polite">
          <div className="order-heading"><h2>Detalle del pedido #{selectedOrder.id}</h2><button type="button" onClick={() => setSelectedOrder(null)}>Cerrar detalle</button></div>
          <p>Cliente: {selectedOrder.customerName} ({selectedOrder.customerEmail})</p>
          <p>Entrega: {selectedOrder.shippingAddress} · Estado: {selectedOrder.status}</p>
          <ul>{selectedOrder.items.map((item) => <li key={item.productId}>{item.quantity} × {item.productName} — {formatCLP(item.unitPrice)}</li>)}</ul>
          <strong>Total: {formatCLP(selectedOrder.total)}</strong>
        </section>
      )}
    </main>
  )
}
