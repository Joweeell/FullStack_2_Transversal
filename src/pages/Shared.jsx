import { useState } from 'react'
import { formatCLP } from '../utils/format.js'

const navigation = [
  ['Inicio', '/'],
  ['Productos', '/productos'],
  ['Nosotros', '/nosotros'],
  ['Blog', '/blog'],
  ['Contacto', '/contacto'],
]

export function Header({ cartCount, user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const currentPath = window.location.pathname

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
          <a className="brand" href="/" aria-label="Pastelería Mil Sabores, inicio">
            <img className="brand-logo" src="/mil-sabores-logo.png" alt="Pastelería Mil Sabores" />
          </a>
          <nav className={`main-nav${menuOpen ? ' open' : ''}`} aria-label="Navegación principal">
            {navigation.map(([label, href]) => (
              <a
                className={currentPath === href || (href !== '/' && currentPath === href) ? 'active' : ''}
                href={href}
                key={href}
              >
                {label}
              </a>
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
                <span className="header-user">{user.name}</span>
                {user.role === 'ADMIN'
                  ? <a className="header-link" href="/admin">Administración</a>
                  : user.role === 'SELLER'
                    ? <a className="header-link" href="/vendedor">Pedidos</a>
                    : <a className="header-link" href="/mis-pedidos">Mis pedidos</a>}
                <button className="header-link header-logout" type="button" onClick={onLogout}>Salir</button>
              </>
            ) : <a className="icon-button" href="/iniciar-sesion" aria-label="Iniciar sesión">👤</a>}
            <a className="icon-button" href="/carrito" aria-label="Carrito">
              🛒<span className="cart-count">{cartCount}</span>
            </a>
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
            <li><a href="/productos">Productos</a></li>
            <li><a href="/nosotros">Nuestra historia</a></li>
            <li><a href="/blog">Blog</a></li>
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
        <div className="breadcrumbs"><a href="/">Inicio</a> / {current}</div>
        <h1>{title}</h1>
      </div>
    </header>
  )
}

export function ProductCard({ product, onAdd }) {
  return (
    <article className="product-card">
      <img className="product-image" src={product.image} alt={product.name} />
      <div className="product-body">
        <span className="product-category">{product.category}</span>
        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <div className="product-actions">
          <span className="product-price">{formatCLP(product.price)}</span>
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
