import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeading } from './Shared.jsx'
import { api } from '../services/api.js'
import { formatCLP } from '../utils/format.js'

export default function PagoResultado({ onApproved }) {

  const [params] = useSearchParams()

  const paymentId =
    params.get('paymentId') ||
    sessionStorage.getItem('milSaboresPendingPayment')

  const [payment, setPayment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    if (!paymentId) {
      setLoading(false)
      return
    }

    api.paymentResult(paymentId)
      .then(data => {
        if (!active) return

        setPayment(data)

        if (data.status === 'AUTHORIZED') {
          if (
            sessionStorage.getItem('milSaboresPendingPayment')
            === String(data.paymentId)
          ) {
            onApproved()
            sessionStorage.removeItem('milSaboresPendingPayment')
          }
        }

        if (['REJECTED', 'CANCELLED'].includes(data.status)) {
          sessionStorage.removeItem('milSaboresPendingPayment')
        }
      })
      .catch(err => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }

  }, [paymentId, onApproved])

  const approved = payment?.status === 'AUTHORIZED'

  const rejected = ['REJECTED', 'CANCELLED']
    .includes(payment?.status)

  return (
    <main>
      <PageHeading title="Resultado del pago" current="Pago" />

      <section className="section">
        <div className="container">
          <div className="card" style={{
            maxWidth: 650,
            margin: '0 auto',
            textAlign: 'center',
            padding: 32
          }}>

            <p>Webpay Plus - Ambiente de pruebas</p>

            {loading ? (
              <h2>Verificando transaccion...</h2>
            ) : error ? (
              <>
                <h2>No pudimos consultar el pago</h2>
                <p>{error}</p>
              </>
            ) : approved ? (
              <>
                <div style={{
                  fontSize: 64,
                  color: '#198754'
                }}>&#10003;</div>

                <h2>Pago aprobado</h2>
                <p>Tu pedido ha sido confirmado.</p>
              </>
            ) : rejected ? (
              <>
                <div style={{
                  fontSize: 64,
                  color: '#dc3545'
                }}>&#10005;</div>

                <h2>Pago no aprobado</h2>
                <p>La transaccion no fue autorizada.</p>
              </>
            ) : (
              <>
                <h2>Pago pendiente de verificacion</h2>
                <p>
                  Todavia no podemos confirmar el resultado.
                  No realices otro pago hasta verificarlo.
                </p>
              </>
            )}

            {payment && (
              <div style={{ textAlign: 'left', margin: '24px 0' }}>

                <div className="summary-row">
                  <span>Pedido</span>
                  <strong>#{payment.orderId}</strong>
                </div>

                <div className="summary-row">
                  <span>Monto</span>
                  <strong>{formatCLP(payment.amount)}</strong>
                </div>

                <div className="summary-row">
                  <span>Estado</span>
                  <strong>{payment.status}</strong>
                </div>

                {approved && (
                  <div className="summary-row">
                    <span>Autorizacion</span>
                    <strong>{payment.authorizationCode}</strong>
                  </div>
                )}

              </div>
            )}

            <div style={{
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: 12,
              marginTop: 24
            }}>

              <Link className="button" to="/mis-pedidos">
                Ver mis pedidos
              </Link>

              {rejected && (
                <Link className="button" to="/carrito">
                  Volver al carrito
                </Link>
              )}

              {!loading && !approved && !rejected && (
                <button
                  className="button"
                  onClick={() => window.location.reload()}
                >
                  Consultar nuevamente
                </button>
              )}

              {approved && (
                <Link className="button" to="/productos">
                  Seguir comprando
                </Link>
              )}

            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
