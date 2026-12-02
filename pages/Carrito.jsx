import { PageHeading } from './Shared.jsx'
import { formatCLP } from '../src/utils/format.js'

export default function Carrito({ cart, onChangeQuantity }) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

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
            <button className="button" type="button" style={{ width: '100%', marginTop: 16 }}>Continuar compra</button>
          </aside>
        </div>
      </section>
    </main>
  )
}
