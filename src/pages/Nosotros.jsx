import { PageHeading } from './Shared.jsx'

export default function Nosotros() {
  return (
    <main>
      <PageHeading title="Una tradición familiar" current="Nosotros" />
      <section className="section">
        <div className="container two-columns">
          <article className="card">
            <span className="eyebrow">Nuestra historia</span>
            <h2>20 años endulzando momentos</h2>
            <p>Pastelería Mil Sabores nació como un emprendimiento familiar dedicado a transformar celebraciones en recuerdos. Cada preparación combina recetas tradicionales, técnicas modernas e ingredientes seleccionados.</p>
            <h3>Nuestra misión</h3>
            <p>Crear experiencias dulces y accesibles, elaboradas con responsabilidad, calidad y cercanía.</p>
          </article>
          <aside className="card">
            <h3>Equipo desarrollador</h3>
            <p><strong>Joweeell</strong><br />Diseño y desarrollo frontend</p>
            <p><strong>Equipo Mil Sabores</strong><br />Administración y experiencia de usuario</p>
          </aside>
        </div>
      </section>
    </main>
  )
}
