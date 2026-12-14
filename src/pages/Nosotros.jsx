import { Link } from 'react-router-dom'
import { PageHeading } from './Shared.jsx'

export default function Nosotros() {
  return (
    <main className="about-page">
      <PageHeading title="Una tradición familiar" current="Nosotros" />

      <section className="about-hero">
        <div className="container">
          <div className="about-hero-content">
            <span className="eyebrow">Pastelería Mil Sabores</span>
            <h2>20 años endulzando momentos</h2>
            <p>
              Porque cada celebración merece un sabor especial.
              Descubre la tradición y dedicación detrás de nuestras preparaciones.
            </p>
            <Link className="button" to="/productos">
              Explorar nuestros productos
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container about-story">
          <div className="about-story-image">
            <img
              src="/images/nosotros/historia.jpg"
              alt="Torta artesanal decorada con frutas"
              loading="lazy"
            />
            <div className="about-years">
              <strong>20</strong>
              <span>Años de tradición</span>
            </div>
          </div>

          <article className="about-story-content">
            <span className="eyebrow">Nuestra historia</span>
            <h2>Una pasión que nace en familia</h2>
            <p>
              Pastelería Mil Sabores nació como un emprendimiento familiar dedicado a transformar celebraciones en recuerdos. Cada preparación combina recetas tradicionales, técnicas modernas e ingredientes seleccionados.
            </p>
            <p>
              Creemos que compartir algo dulce es una manera de expresar
              cariño. Por eso, buscamos acompañar cumpleaños, reuniones
              familiares y todos aquellos momentos que merecen ser celebrados.
            </p>
            <Link to="/contacto" className="button button-outline">
              Contáctanos
            </Link>
          </article>
        </div>
      </section>

      <section className="about-purpose">
        <div className="container about-purpose-grid">
          <article className="about-purpose-card">
            <span className="about-number">01</span>
            <h3>Nuestra misión</h3>
            <p>
              Crear experiencias dulces y accesibles, elaboradas con responsabilidad, calidad y cercanía.
            </p>
          </article>

          <article className="about-purpose-card">
            <span className="about-number">02</span>
            <h3>Nuestra visión</h3>
            <p>
              Ser una pastelería reconocida por su calidad, creatividad
              y compromiso con sus clientes, manteniendo siempre
              nuestra esencia familiar.
            </p>
          </article>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="about-section-heading">
            <span className="eyebrow">Lo que nos identifica</span>
            <h2>Nuestros valores</h2>
            <p>Los principios que inspiran cada preparación.</p>
          </div>

          <div className="about-values-grid">
            <article className="about-value">
              <span className="about-value-icon" aria-hidden="true">♡</span>
              <h3>Pasión</h3>
              <p>Amor y dedicación en cada uno de nuestros productos.</p>
            </article>

            <article className="about-value">
              <span className="about-value-icon" aria-hidden="true">✦</span>
              <h3>Calidad</h3>
              <p>Cuidado en la selección de ingredientes y preparaciones.</p>
            </article>

            <article className="about-value">
              <span className="about-value-icon" aria-hidden="true">♧</span>
              <h3>Tradición</h3>
              <p>Recetas que mantienen viva nuestra esencia familiar.</p>
            </article>

            <article className="about-value">
              <span className="about-value-icon" aria-hidden="true">✓</span>
              <h3>Compromiso</h3>
              <p>Responsabilidad y cercanía con nuestros clientes.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section about-team">
        <div className="container">
          <div className="about-section-heading">
            <span className="eyebrow">Detrás de nuestra plataforma</span>
            <h2>Equipo desarrollador</h2>
            <p>
              Proyecto académico desarrollado por estudiantes
              de Ingeniería en Informática de Duoc UC.
            </p>
          </div>

          <div className="about-team-grid">
            <article className="about-team-card">
              <div className="about-avatar" aria-hidden="true">OA</div>
              <h3>Oswell Andrade</h3>
              <span>Desarrollador Fullstack</span>
            </article>

            <article className="about-team-card">
              <div className="about-avatar" aria-hidden="true">AS</div>
              <h3>Alejandro Salazar</h3>
              <span>Desarrollador Fullstack</span>
            </article>

            <article className="about-team-card">
              <div className="about-avatar" aria-hidden="true">BN</div>
              <h3>Benjamín Navarrete</h3>
              <span>Desarrollador Fullstack</span>
            </article>
          </div>

          <div className="about-academic">
            <strong>Duoc UC</strong>
            <span>Desarrollo Fullstack II · Sección 005D</span>
            <span>Docente: Diego Robles</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="about-cta">
            <span className="eyebrow">Un sabor para cada ocasión</span>
            <h2>Tu próximo momento dulce comienza aquí</h2>
            <p>Descubre nuestras tortas, pasteles y ofertas especiales.</p>
            <div className="about-cta-actions">
              <Link to="/productos" className="button">
                Ver catálogo
              </Link>
              <Link to="/ofertas" className="button button-outline">
                Ver ofertas
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}