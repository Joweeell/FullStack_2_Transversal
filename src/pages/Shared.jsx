import { Link, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { formatCLP } from '../utils/format.js'

const navigation = [
  ['Inicio', '/'],
  ['Productos', '/productos'],
  ['Ofertas', '/ofertas'],
  ['Nosotros', '/nosotros'],
  ['Blog', '/blog'],
  ['Contacto', '/contacto'],
]

export function Header({ cartCount, user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const currentPath = useLocation().pathname

  return (
    <>
      <div className="topbar">
        <div className="container">
          <span>Hecho artesanalmente en Chile</span>
          <span>Pedidos y consultas: +56 9 5555 5555</span>
        </div>
      </div>
      <header className="site-header">
        <div className="container header-row">
          <Link className="brand" to="/" aria-label="Pastelería Mil Sabores, inicio">
            <img className="brand-logo" src="/mil-sabores-logo.png" alt="Pastelería Mil Sabores" />
          </Link>
          <nav className={`main-nav${menuOpen ? ' open' : ''}`} aria-label="Navegación principal">
            {navigation.map(([label, href]) => (
              <Link
                className={currentPath === href || (href !== '/' && currentPath === href) ? 'active' : ''}
                to={href}
                key={href}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <button
              className="icon-button menu-button"
              type="button"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              ☰
            </button>
            {user ? (
              <>
                {user.role === "CUSTOMER" && <span className="header-user">{user.name}</span>}
                {user.role === 'ADMIN'
                  ? <Link className="header-link" to="/admin">Administración</Link>
                  : user.role === 'SELLER'
                    ? <Link className="header-link" to="/vendedor">Pedidos</Link>
                    : <Link className="header-link" to="/mis-pedidos">Mis pedidos</Link>}
                <button className="header-link header-logout" type="button" onClick={onLogout}>Salir</button>
              </>
            ) : <Link className="icon-button" to="/iniciar-sesion" aria-label="Iniciar sesión">👤</Link>}
            <Link className="icon-button" to="/carrito" aria-label="Carrito">
              🛒<span className="cart-count">{cartCount}</span>
            </Link>
          </div>
        </div>
      </header>
    </>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <h3>Pastelería Mil Sabores</h3>
          <p>Endulzando tus momentos especiales desde hace 20 años.</p>
        </div>
        <div>
          <h3>Explorar</h3>
          <ul>
            <li><Link to="/productos">Productos</Link></li>
            <li><Link to="/nosotros">Nuestra historia</Link></li>
            <li><Link to="/blog">Blog</Link></li>
          </ul>
        </div>
        <div>
          <h3>Contacto</h3>
          <ul>
            <li>contacto@milsabores.cl</li>
            <li>+56 9 5555 5555</li>
            <li>Santiago, Chile</li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">© 2026 Pastelería Mil Sabores</div>
    </footer>
  )
}

export function PageHeading({ title, current }) {
  return (
    <header className="page-header">
      <div className="container">
        <div className="breadcrumbs"><Link to="/">Inicio</Link> / {current}</div>
        <h1>{title}</h1>
      </div>
    </header>
  )
}

export function ProductCard({ product, onAdd }) {
  return (
    <article className="product-card">
      <img className="product-image"
  src={product.image || '/images/product-placeholder.svg'}
  alt={product.name}
  onError={e => {
    if (!e.currentTarget.src.endsWith('/images/product-placeholder.svg'))
      e.currentTarget.src = '/images/product-placeholder.svg'
  }}
/>
      <div className="product-body">
        <span className="product-category">{product.category}</span>
        <h3>
          <Link className="catalog-product-name" to={`/productos/${product.id}`}>
            {product.name}
          </Link>
        </h3>
        <p className="catalog-availability">
          {product.stock > 0 ? 'Disponible' : 'Agotado'}
        </p>
        <Link className="catalog-detail-link" to={`/productos/${product.id}`}>
          Ver detalle
        </Link>
        <p>{product.description}</p>
        <div className="product-actions">
          <div className="offer-price">
  {product.discountPercent > 0 && (
    <>
      <del>{formatCLP(product.originalPrice)}</del>
      <span className="offer-badge">-{product.discountPercent}%</span>
    </>
  )}
  <span className="product-price">{formatCLP(product.price)}</span>
</div>
          <button className="button" type="button" disabled={!product.active || product.stock < 1} onClick={() => onAdd(product)}>
            {product.stock < 1 ? 'Agotado' : 'Añadir'}
          </button>
        </div>
      </div>
    </article>
  )
}

export function ProductGrid({ products, onAdd }) {
  return (
    <div className="product-grid">
      {products.length
        ? products.map((product) => <ProductCard key={product.id} product={product} onAdd={onAdd} />)
        : <p>No encontramos productos que coincidan con tu búsqueda.</p>}
    </div>
  )
}
