import { Link, useParams } from 'react-router-dom'
import { PageHeading } from './Shared.jsx'

const articles = [
  {
    id: 'torta-perfecta',
    category: 'Tendencias',
    title: 'Cómo elegir la torta perfecta',
    description: 'Encuentra la torta ideal para tu celebración.',
    image: 'https://images.unsplash.com/photo-1488477304112-4944851de03d?auto=format&fit=crop&w=800&q=85',
    paragraphs: [
      'Elegir una torta comienza por conocer la cantidad de invitados y el tipo de celebración.',
      'Considera los sabores favoritos de tus invitados. El chocolate, la vainilla y las frutas son alternativas clásicas.',
      'Personaliza la decoración según la temática del evento y realiza tu pedido con anticipación.'
    ]
  },
  {
    id: 'mesa-de-postres',
    category: 'Consejos',
    title: 'Postres para una mesa equilibrada',
    description: 'Combina sabores y texturas para sorprender a tus invitados.',
    image: 'https://images.unsplash.com/photo-1559620192-032c4bc4674e?auto=format&fit=crop&w=800&q=85',
    paragraphs: [
      'Una mesa de postres puede combinar diferentes sabores, colores y presentaciones.',
      'Incluye alternativas como brownies, cheesecake, cupcakes y pasteles de frutas.',
      'Organiza los productos en diferentes alturas para conseguir una presentación atractiva.'
    ]
  },
  {
    id: 'mini-pasteles',
    category: 'Eventos',
    title: 'Mini pasteles en celebraciones',
    description: 'Descubre las ventajas de los postres individuales.',
    image: 'https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=800&q=85',
    paragraphs: [
      'Los mini pasteles son una excelente alternativa para cumpleaños, reuniones y eventos.',
      'Su formato individual facilita el servicio y permite ofrecer distintos sabores.',
      'Combina cupcakes, macarons y brownies para crear una selección personalizada.'
    ]
  }
]

function ArticleImage({ article }) {
  return (
    <img src={article.image} alt={article.title}
      onError={e => {
        if (!e.currentTarget.src.endsWith('/images/product-placeholder.svg'))
          e.currentTarget.src = '/images/product-placeholder.svg'
      }} />
  )
}

export default function Blog() {
  return (
    <main>
      <PageHeading title="Noticias y consejos" current="Blog" />

      <section className="section">
        <div className="container blog-grid">
          {articles.map(article => (
            <article className="blog-card" key={article.id}>
              <ArticleImage article={article} />
              <div className="blog-body">
                <span className="eyebrow">{article.category}</span>
                <h2>{article.title}</h2>
                <p>{article.description}</p>
                <Link className="button" to={`/blog/${article.id}`}>
                  Leer artículo
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export function BlogDetail() {
  const { id } = useParams()
  const article = articles.find(item => item.id === id)

  return (
    <main>
      <PageHeading title={article?.title || 'Artículo no encontrado'}
        current="Blog" />

      <section className="section">
        <div className="container">
          <Link className="button button-outline" to="/blog">
            Volver al blog
          </Link>

          {article && (
            <article className="card blog-detail">
              <ArticleImage article={article} />
              <span className="eyebrow">{article.category}</span>
              <h2>{article.title}</h2>

              {article.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}

              <Link className="button" to="/productos">
                Explorar nuestros productos
              </Link>
            </article>
          )}
        </div>
      </section>
    </main>
  )
}