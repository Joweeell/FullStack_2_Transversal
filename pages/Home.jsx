import { ProductGrid } from './Shared.jsx'

export default function Home({ products, onAdd }) {
  return (
    <main>
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <span className="eyebrow">Pastelería artesanal</span>
            <h1>Sabores que cuentan historias</h1>
            <p>Creaciones hechas a mano con ingredientes frescos, dedicación y el cariño de siempre.</p>
            <a className="button" href="/productos">Ver catálogo</a>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div><span className="eyebrow">Favoritos</span><h2>Nuestras especialidades</h2></div>
            <a className="button button-outline" href="/productos">Ver todos</a>
          </div>
          <ProductGrid products={products.slice(0, 4)} onAdd={onAdd} />
        </div>
      </section>
      <section className="feature-strip">
        <div className="container feature-grid">
          <div className="feature"><span>01</span><div><strong>Entrega a domicilio</strong><span>Dentro de Santiago</span></div></div>
          <div className="feature"><span>02</span><div><strong>Hecho artesanal</strong><span>Con ingredientes frescos</span></div></div>
          <div className="feature"><span>03</span><div><strong>Diseño personalizado</strong><span>Para cada celebración</span></div></div>
        </div>
      </section>
    </main>
  )
}
