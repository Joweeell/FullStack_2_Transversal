import { useState } from 'react'
import { PageHeading } from './Shared.jsx'
import { formatCLP } from '../utils/format.js'

export default function Carrito({ cart, user, onChangeQuantity, onCheckout, onClearCart }) {
  const [shippingAddress, setShippingAddress] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const checkout = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setMessage('')
    try {
      const order = await onCheckout({
        shippingAddress,
        contactPhone,
        items: cart.map((item) => ({ productId: item.id, quantity: item.quantity })),
      })
      onClearCart()
      setMessage(`Pedido #${order.id} creado correctamente. Puedes revisar su estado en Mis pedidos.`)
      setIsError(false)
    } catch (error) {
      setMessage(error.message)
      setIsError(true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main>
      <PageHeading title="Tu carrito" current="Carrito" />
      <section className="section">
        <div className="container cart-layout">
          <div>
            {cart.length === 0 ? (
              <div className="card">
                <h2>Tu carrito está vacío</h2>
                <p>Explora nuestro catálogo y elige tu próxima tentación.</p>
                <a className="button" href="/productos">Ver productos</a>
              </div>
            ) : cart.map((item) => (
              <div className="cart-item" key={item.id}>
                <img src={item.image} alt={item.name} />
                <div><strong>{item.name}</strong><div>{formatCLP(item.price)}</div></div>
                <div className="quantity" aria-label={`Cantidad de ${item.name}`}>
                  <button type="button" aria-label="Disminuir cantidad" onClick={() => onChangeQuantity(item.id, -1)}>−</button>
                  <span>{item.quantity}</span>
                  <button type="button" aria-label="Aumentar cantidad" onClick={() => onChangeQuantity(item.id, 1)}>+</button>
                </div>
              </div>
            ))}
          </div>
          <aside className="card">
            <h2>Resumen</h2>
            <div className="summary-row"><span>Subtotal</span><strong>{formatCLP(subtotal)}</strong></div>
            <div className="summary-row"><span>Envío</span><span>Por calcular</span></div>
            <div className="summary-row total"><span>Total</span><strong>{formatCLP(subtotal)}</strong></div>
            {!user ? (
              <a className="button" style={{ width: '100%', marginTop: 16 }} href="/iniciar-sesion?next=%2Fcarrito">Inicia sesión para comprar</a>
            ) : (
              <form className="checkout-form" onSubmit={checkout}>
                <h3>Datos de entrega</h3>
                <label htmlFor="shipping-address">Dirección</label>
                <input id="shipping-address" required maxLength={250} value={shippingAddress} onChange={(event) => setShippingAddress(event.target.value)} />
                <label htmlFor="contact-phone">Teléfono de contacto</label>
                <input id="contact-phone" required maxLength={30} value={contactPhone} onChange={(event) => setContactPhone(event.target.value)} />
                <button className="button" type="submit" disabled={submitting} style={{ width: '100%', marginTop: 16 }}>
                  {submitting ? 'Procesando...' : 'Confirmar pedido'}
                </button>
              </form>
            )}
            {message && <p className={isError ? 'form-error-message' : 'form-success-message'} role={isError ? 'alert' : 'status'}>{message}</p>}
          </aside>
        </div>
      </section>
    </main>
  )
}
