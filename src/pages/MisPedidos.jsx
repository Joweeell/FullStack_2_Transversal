import { orderStatusLabel } from '../utils/orderStatus.js'
import { useEffect, useState } from 'react'
import { PageHeading } from './Shared.jsx'
import { api } from '../services/api.js'
import { formatCLP } from '../utils/format.js'

export default function MisPedidos({ user, authReady }) {
  const [orders, setOrders] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!authReady) return
    if (!user) return
    api.customerOrders()
      .then(setOrders)
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false))
  }, [authReady, user])

  return (
    <main>
      <PageHeading title="Mis pedidos" current="Mis pedidos" />
      <section className="section">
        <div className="container">
          {!authReady ? <p>Cargando sesión...</p> : !user ? (
            <div className="card"><p>Inicia sesión para consultar tus pedidos.</p><a className="button" href="/iniciar-sesion?next=%2Fmis-pedidos">Iniciar sesión</a></div>
          ) : loading ? <p>Cargando pedidos...</p> : error ? <p className="form-error-message" role="alert">{error}</p> : orders.length === 0 ? (
            <div className="card"><p>Aún no tienes pedidos.</p><a className="button" href="/productos">Ver productos</a></div>
          ) : (
            <div className="orders-list">
              {orders.map((order) => (
                <article className="card order-card" key={order.id}>
                  <div className="order-heading">
                    <h2>Pedido #{order.id}</h2>
                    <strong>{orderStatusLabel(order.status)}</strong>
                  </div>
                  <p>{new Date(order.createdAt).toLocaleString('es-CL')}</p>
                  <p>Entrega: {order.shippingAddress}</p>
                  <ul>
                    {order.items.map((item) => <li key={item.productId}>{item.quantity} × {item.productName} — {formatCLP(item.unitPrice)}</li>)}
                  </ul>
                  <div className="summary-row total"><span>Total</span><strong>{formatCLP(order.total)}</strong></div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
