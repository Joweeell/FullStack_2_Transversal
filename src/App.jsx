import { useEffect, useState } from 'react'
import Blog from './pages/Blog.jsx'
import Carrito from './pages/Carrito.jsx'
import Contacto from './pages/Contacto.jsx'
import Home from './pages/Home.jsx'
import IniciarSesion from './pages/IniciarSesion.jsx'
import Nosotros from './pages/Nosotros.jsx'
import MisPedidos from './pages/MisPedidos.jsx'
import Seller from './pages/Seller.jsx'
import Productos from './pages/Productos.jsx'
import Registro from './pages/Registro.jsx'
import Admin from './pages/Admin.jsx'
import { Footer, Header } from './pages/Shared.jsx'
import { api } from './services/api.js'
import './App.css'

const cartStorageKey = 'milSaboresCart'

function readCart() {
  const savedCart = localStorage.getItem(cartStorageKey)
  return savedCart ? JSON.parse(savedCart) : []
}

function App() {
  const [cart, setCart] = useState(readCart)
  const [products, setProducts] = useState([])
  const [catalogError, setCatalogError] = useState('')
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [authError, setAuthError] = useState('')
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  const page = {
    '/': 'home',
    '/productos': 'productos',
    '/carrito': 'carrito',
    '/nosotros': 'nosotros',
    '/blog': 'blog',
    '/contacto': 'contacto',
    '/iniciar-sesion': 'login',
    '/registro': 'registro',
    '/admin': 'admin',
    '/mis-pedidos': 'orders',
    '/vendedor': 'seller',
  }[path] || 'home'

  useEffect(() => {
    localStorage.setItem(cartStorageKey, JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    api.products()
      .then(setProducts)
      .catch((error) => setCatalogError(error.message))
    api.me()
      .then(setUser)
      .catch((error) => {
        if (error.status !== 401) setAuthError(error.message)
      })
      .finally(() => setAuthReady(true))
  }, [])

  const addToCart = (product) => {
    if (!product.active || product.stock < 1) return
    setCart((currentCart) => {
      const existing = currentCart.find((item) => item.id === product.id)
      return existing
        ? currentCart.map((item) => item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item)
        : [...currentCart, { ...product, quantity: 1 }]
    })
  }

  const changeQuantity = (productId, amount) => {
    setCart((currentCart) => currentCart
      .map((item) => item.id === productId
        ? { ...item, quantity: item.quantity + amount }
        : item)
      .filter((item) => item.quantity > 0))
  }

  const login = async (email, password) => {
    await api.login(email, password)
    const currentUser = await api.me()
    setUser(currentUser)
    setAuthError('')
  }

  const logout = async () => {
    try {
      await api.logout()
      setUser(null)
      setAuthError('')
      return true
    } catch (error) {
      setAuthError(error.message)
      return false
    }
  }

  if (page === 'admin') {
    if (!authReady) return <main className="section"><div className="container">Cargando sesión...</div></main>
    if (!user) {
      return (
        <main className="section"><div className="container card">
          <h1>Acceso restringido</h1>
          <p>Inicia sesión con una cuenta administradora para continuar.</p>
          <a className="button" href="/iniciar-sesion?next=%2Fadmin">Iniciar sesión</a>
        </div></main>
      )
    }
    if (user.role !== 'ADMIN') {
      return <main className="section"><div className="container card"><h1>Acceso restringido</h1><p>Tu cuenta no tiene permisos de administración.</p><a href="/">Volver a la tienda</a></div></main>
    }
    return <Admin user={user} onLogout={logout} />
  }

  if (page === 'seller') {
    if (!authReady) return <main className="section"><div className="container">Cargando sesión...</div></main>
    if (!user || !['ADMIN', 'SELLER'].includes(user.role)) {
      return <main className="section"><div className="container card"><h1>Acceso restringido</h1><p>Inicia sesión con una cuenta de vendedor.</p><a className="button" href="/iniciar-sesion?next=%2Fvendedor">Iniciar sesión</a></div></main>
    }
    return <Seller user={user} onLogout={logout} />
  }

  const views = {
    home: <Home products={products} onAdd={addToCart} />,
    productos: <Productos products={products} onAdd={addToCart} />,
    carrito: <Carrito cart={cart} user={user} onChangeQuantity={changeQuantity} onCheckout={api.createOrder} onClearCart={() => setCart([])} />,
    nosotros: <Nosotros />,
    blog: <Blog />,
    contacto: <Contacto />,
    login: <IniciarSesion onLogin={login} />,
    registro: <Registro />,
    orders: <MisPedidos user={user} authReady={authReady} />,
    seller: <Seller user={user} onLogout={logout} />,
  }

  return (
    <>
      <Header cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)} user={user} onLogout={logout} />
      {catalogError && <div className="container alert show error" role="alert">No se pudo cargar el catálogo: {catalogError}</div>}
      {authError && <div className="container alert show error" role="alert">{authError}</div>}
      {views[page]}
      <Footer />
    </>
  )
}

export default App
