import { useEffect, useState } from 'react'
import { PageHeading } from './Shared.jsx'
import { formatCLP } from '../utils/format.js'
import LocationFields from '../components/LocationFields.jsx'

export default function Carrito({
  cart,
  user,
  onChangeQuantity,
  onCheckout,
  onClearCart
}) {
  const [shippingAddress, setShippingAddress] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [region, setRegion] = useState('')
  const [comuna, setComuna] = useState('')
  const [editing, setEditing] = useState(false)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  )

  useEffect(() => {
    setShippingAddress(user?.address || '')
    setContactPhone(user?.phone || '')
    setRegion(user?.region || '')
    setComuna(user?.comuna || '')

    setEditing(
      !user?.address ||
      !user?.phone ||
      !user?.region ||
      !user?.comuna
    )
  }, [user])

  const restoreProfile = () => {
    setShippingAddress(user?.address || '')
    setContactPhone(user?.phone || '')
    setRegion(user?.region || '')
    setComuna(user?.comuna || '')
  }

  const checkout = async event => {
    event.preventDefault()

    if (sessionStorage.getItem('milSaboresPendingPayment')) {
      window.location.assign('/pago/resultado')
      return
    }

    if (submitting || !cart.length || user?.role !== 'CUSTOMER') {
      return
    }

    if (!shippingAddress.trim() || !region || !comuna) {
      setMessage('Completa los datos de entrega.')
      setIsError(true)
      return
    }

    if (!/^(\+?56)?9\d{8}$/.test(contactPhone.replace(/\s/g, ''))) {
      setMessage('Ingresa un telefono chileno valido.')
      setIsError(true)
      return
    }

    setSubmitting(true)
    setMessage('')

    try {
      const payment = await onCheckout({
        shippingAddress: [
          shippingAddress.trim(),
          comuna,
          region
        ].join(', '),

        contactPhone: contactPhone.replace(/\s/g, ''),

        items: cart.map(item => ({
          productId: item.id,
          quantity: item.quantity
        }))
      })

      const url = new URL(payment.url)

      if (
        url.protocol !== 'https:' ||
        url.hostname !== 'webpay3gint.transbank.cl'
      ) {
        throw new Error('URL de pago no permitida.')
      }

      sessionStorage.setItem(
        'milSaboresPendingPayment',
        String(payment.paymentId)
      )

      const form = document.createElement('form')
      form.method = 'POST'
      form.action = url.href

      const token = document.createElement('input')
      token.type = 'hidden'
      token.name = 'token_ws'
      token.value = payment.token

      form.appendChild(token)
      document.body.appendChild(form)
      form.submit()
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
                <h2>Tu carrito esta vacio</h2>
                <p>Explora nuestro catalogo.</p>
                <a className="button" href="/productos">
                  Ver productos
                </a>
              </div>
            ) : cart.map(item => (
              <div className="cart-item" key={item.id}>

                <img
  src={item.image || '/images/product-placeholder.svg'}
  alt={item.name}
  onError={e => {
    if (!e.currentTarget.src.endsWith('/images/product-placeholder.svg'))
      e.currentTarget.src = '/images/product-placeholder.svg'
  }}
/>

                <div>
                  <strong>{item.name}</strong>
                  <div>{formatCLP(item.price)}</div>
                </div>

                <div
                  className="quantity"
                  aria-label={`Cantidad de ${item.name}`}
                >
                  <button
                    type="button"
                    disabled={submitting}
                    aria-label="Disminuir cantidad"
                    onClick={() => onChangeQuantity(item.id, -1)}
                  >
                    -
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    type="button"
                    aria-label="Aumentar cantidad"
                    disabled={submitting || item.quantity >= item.stock}
                    onClick={() => onChangeQuantity(item.id, 1)}
                  >
                    +
                  </button>
                </div>

              </div>
            ))}
          </div>

          <aside className="card">
            <h2>Resumen</h2>

            <div className="summary-row">
              <span>Subtotal</span>
              <strong>{formatCLP(subtotal)}</strong>
            </div>

            <div className="summary-row">
              <span>Envio</span>
              <span>No incluido</span>
            </div>

            <div className="summary-row total">
              <span>Total productos</span>
              <strong>{formatCLP(subtotal)}</strong>
            </div>

            {cart.length > 0 && (
              !user ? (
                <a
                  className="button"
                  href="/iniciar-sesion?next=%2Fcarrito"
                >
                  Inicia sesion para comprar
                </a>
              ) : user.role !== 'CUSTOMER' ? (
                <p>Debes utilizar una cuenta de cliente para comprar.</p>
              ) : (
                <form className="checkout-form" onSubmit={checkout}>

                  <h3>Datos de entrega</h3>

                  <p className="checkout-profile-note">
                    Utilizamos los datos registrados en tu cuenta.
                  </p>

                  <label htmlFor="shipping-address">
                    Direccion
                  </label>

                  <input
                    id="shipping-address"
                    required
                    maxLength={300}
                    value={shippingAddress}
                    readOnly={!editing || submitting}
                    onChange={e => setShippingAddress(e.target.value)}
                  />

                  {editing ? (
                    <LocationFields
                      region={region}
                      comuna={comuna}
                      onChange={(nextRegion, nextComuna) => {
                        setRegion(nextRegion)
                        setComuna(nextComuna)
                      }}
                    />
                  ) : (
                    <>
                      <label htmlFor="delivery-region">Region</label>
                      <input
                        id="delivery-region"
                        value={region}
                        readOnly
                      />

                      <label htmlFor="delivery-comuna">Comuna</label>
                      <input
                        id="delivery-comuna"
                        value={comuna}
                        readOnly
                      />
                    </>
                  )}

                  <label htmlFor="contact-phone">
                    Telefono de contacto
                  </label>

                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    maxLength={30}
                    value={contactPhone}
                    readOnly={!editing || submitting}
                    onChange={e => setContactPhone(e.target.value)}
                  />

                  <button
                    type="button"
                    className="checkout-edit-button"
                    disabled={submitting}
                    onClick={() => setEditing(!editing)}
                  >
                    {editing
                      ? 'Confirmar datos de entrega'
                      : 'Modificar datos para este pedido'}
                  </button>

                  {editing && (
                    <button
                      type="button"
                      className="checkout-edit-button"
                      disabled={submitting}
                      onClick={restoreProfile}
                    >
                      Usar datos de mi cuenta
                    </button>
                  )}

                  <button
                    className="button"
                    type="submit"
                    disabled={submitting || !cart.length}
                    style={{ width: '100%', marginTop: 16 }}
                  >
                    {submitting
                      ? 'Procesando...'
                      : 'Pagar con Webpay'}
                  </button>

                </form>
              )
            )}

            {message && (
              <p
                className={
                  isError
                    ? 'form-error-message'
                    : 'form-success-message'
                }
                role={isError ? 'alert' : 'status'}
              >
                {message}
              </p>
            )}

            {message && !isError && (
              <a className="button" href="/mis-pedidos">
                Ver mis pedidos
              </a>
            )}

          </aside>
        </div>
      </section>
    </main>
  )
}