import { PageHeading } from './Shared.jsx'

const articles = [
  {
    category: 'Tendencias',
    title: 'Cómo elegir la torta perfecta',
    description: 'Considera invitados, estilo de la celebración y nivel de dulzor antes de definir el diseño.',
    image: 'https://images.unsplash.com/photo-1488477304112-4944851de03d?auto=format&fit=crop&w=800&q=85',
    alt: 'Decoración de torta',
  },
  {
    category: 'Consejos',
    title: 'Postres para una mesa equilibrada',
    description: 'Combina texturas cremosas, crujientes y frescas para lograr una propuesta completa.',
    image: 'https://images.unsplash.com/photo-1559620192-032c4bc4674e?auto=format&fit=crop&w=800&q=85',
    alt: 'Postres variados',
  },
  {
    category: 'Eventos',
    title: 'Mini pasteles en celebraciones',
    description: 'Los productos individuales facilitan el servicio y permiten ofrecer varios sabores.',
    image: 'https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=800&q=85',
    alt: 'Cupcakes decorados',
  },
]

export default function Blog() {
  return (
    <main>
      <PageHeading title="Noticias y consejos" current="Blog" />
      <section className="section">
        <div className="container blog-grid">
          {articles.map((article) => (
            <article className="blog-card" key={article.title}>
              <img src={article.image} alt={article.alt} />
              <div className="blog-body">
                <span className="eyebrow">{article.category}</span>
                <h2>{article.title}</h2>
                <p>{article.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
