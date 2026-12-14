import Ofertas from './pages/Ofertas.jsx'
import { useCallback, useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom'
import Blog, { BlogDetail } from './pages/Blog.jsx'
import Carrito from './pages/Carrito.jsx'
import PagoResultado from './pages/PagoResultado.jsx'
import Contacto from './pages/Contacto.jsx'
import Home from './pages/Home.jsx'
import IniciarSesion from './pages/IniciarSesion.jsx'
import Nosotros from './pages/Nosotros.jsx'
import MisPedidos from './pages/MisPedidos.jsx'
import Seller from './pages/Seller.jsx'
import Productos, { PublicProductDetail } from './pages/Productos.jsx'
import Registro from './pages/Registro.jsx'
import Admin from './pages/Admin.jsx'
import { Footer, Header } from './pages/Shared.jsx'
import { api } from './services/api.js'
import './App.css'

const cartStorageKey = 'milSaboresCart'

function readCart() {
  try {
    return JSON.parse(localStorage.getItem(cartStorageKey)) || []
  } catch {
    return []
  }
}

function ProtectedRoute({ user, authReady, roles, children }) {
  const location = useLocation()

  if (!authReady) {
    return <main className="section"><div className="container">Cargando sesión...</div></main>
  }

  if (!user) {
    return <Navigate to={'/iniciar-sesion?next=' + encodeURIComponent(location.pathname + location.search)} replace />
  }

  if (!roles.includes(user.role)) {
    return (
      <main className="section">
        <div className="container card">
          <h1>Acceso restringido</h1>
          <p>Tu cuenta no tiene permisos para acceder a esta sección.</p>
          <Link className="button" to="/">Volver a la tienda</Link>
        </div>
      </main>
    )
  }

  return children
}

function AppContent() {
  const navigate = useNavigate()
  const location = useLocation()
  const [cart, setCart] = useState(readCart)
  const [products, setProducts] = useState([])
  const [catalogError, setCatalogError] = useState('')
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    localStorage.setItem(cartStorageKey, JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    let active = true

    api.products()
      .then(data => { if (active) setProducts(data) })
      .catch(error => { if (active) setCatalogError(error.message) })

    api.me()
      .then(data => { if (active) setUser(data) })
      .catch(error => {
        if (active && error.status !== 401) setAuthError(error.message)
      })
      .finally(() => { if (active) setAuthReady(true) })

    return () => { active = false }
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  // Actualizar catalogo publico
  useEffect(() => {
    const path = location.pathname

    if (path.startsWith('/admin') || path.startsWith('/vendedor')) return

    let active = true

    api.products()
      .then(data => {
        if (active) {
          setProducts(data)
          setCatalogError('')
        }
      })
      .catch(error => {
        if (active) setCatalogError(error.message)
      })

    return () => { active = false }
  }, [location.pathname])

  // Sincronizar carrito con catalogo
  useEffect(() => {
    if (!products.length || sessionStorage.getItem('milSaboresPendingPayment')) return

    setCart(previous => previous.flatMap(item => {
      const current = products.find(p => p.id === item.id)

      if (!current || !current.active || current.stock < 1) return []

      return [{
        ...current,
        quantity: Math.min(item.quantity, current.stock)
      }]
    }))
  }, [products])

  const addToCart = product => {
    if (!product.active || product.stock < 1) return

    setCart(current => {
      const existing = current.find(item => item.id === product.id)

      if (existing) {
        return current.map(item =>
          item.id === product.id
            ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) }
            : item
        )
      }

      return [...current, { ...product, quantity: 1 }]
    })
  }

  const changeQuantity = (productId, amount) => {
    setCart(current => current
      .map(item => item.id === productId
        ? { ...item, quantity: Math.min(item.quantity + amount, item.stock ?? Infinity) }
        : item)
      .filter(item => item.quantity > 0))
  }

  const login = async (email, password) => {
    await api.login(email, password)
    const currentUser = await api.me()
    setUser(currentUser)
    setAuthError('')
    setAuthReady(true)
    return currentUser
  }

  const logout = async () => {
    try {
      await api.logout()
      setUser(null)
      setAuthError('')
      navigate('/', { replace: true })
      return true
    } catch (error) {
      setAuthError('No se pudo cerrar la sesión: ' + error.message)
      return false
    }
  }

  const checkoutOrder = async data => {
    return api.startPayment(data)
  }

  const clearPaidCart = useCallback(() => {
    setCart([])
  }, [])

  const privatePanel =
    location.pathname === '/admin' ||
    location.pathname.startsWith('/admin/') ||
    (location.pathname === '/vendedor' || location.pathname.startsWith('/vendedor/'))

  return (
    <>
      {!privatePanel && (
        <Header
          cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
          user={user}
          onLogout={logout}
        />
      )}

      {catalogError && !privatePanel && (
        <div className="container alert show error" role="alert">
          No se pudo cargar el catálogo: {catalogError}
        </div>
      )}

      {authError && (
        <div className="container alert show error" role="alert">
          {authError}
        </div>
      )}

      <Routes>
        <Route path="/" element={<Home products={products} onAdd={addToCart} />} />
        <Route path="/ofertas" element={<Ofertas onAdd={addToCart} />} />
        <Route path="/productos" element={<Productos products={products} onAdd={addToCart} />} />
        <Route path="/productos/:id" element={<PublicProductDetail onAdd={addToCart} />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:id" element={<BlogDetail />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/iniciar-sesion" element={<IniciarSesion onLogin={login} />} />

        <Route path="/carrito" element={
          <Carrito
            cart={cart}
            user={user}
            onChangeQuantity={changeQuantity}
            onCheckout={checkoutOrder}
            onClearCart={() => setCart([])}
          />
        } />

        <Route path="/pago/resultado" element={
          <ProtectedRoute user={user} authReady={authReady} roles={['CUSTOMER']}>
            <PagoResultado onApproved={clearPaidCart} />
          </ProtectedRoute>
        } />

        <Route path="/mis-pedidos" element={
          <ProtectedRoute user={user} authReady={authReady} roles={['CUSTOMER']}>
            <MisPedidos user={user} authReady={authReady} />
          </ProtectedRoute>
        } />

        <Route path="/admin/*" element={
          <ProtectedRoute user={user} authReady={authReady} roles={['ADMIN']}>
            <Admin user={user} onLogout={logout} />
          </ProtectedRoute>
        } />

        <Route path="/vendedor/*" element={
          <ProtectedRoute user={user} authReady={authReady} roles={['ADMIN', 'SELLER']}>
            <Seller user={user} onLogout={logout} />
          </ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {!privatePanel && <Footer />}
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}