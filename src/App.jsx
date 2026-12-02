import { useEffect, useState } from 'react'
import Blog from '../pages/Blog.jsx'
import Carrito from '../pages/Carrito.jsx'
import Contacto from '../pages/Contacto.jsx'
import Home from '../pages/Home.jsx'
import IniciarSesion from '../pages/IniciarSesion.jsx'
import Nosotros from '../pages/Nosotros.jsx'
import Productos from '../pages/Productos.jsx'
import Registro from '../pages/Registro.jsx'
import Admin from '../pages/Admin.jsx'
import { Footer, Header } from '../pages/Shared.jsx'
import { products } from './data/products.js'
import '../css/styles.css'

const cartStorageKey = 'milSaboresCart'

function readCart() {
  const savedCart = localStorage.getItem(cartStorageKey)
  return savedCart ? JSON.parse(savedCart) : []
}

function App() {
  const [cart, setCart] = useState(readCart)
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
  }[path] || 'home'

  useEffect(() => {
    localStorage.setItem(cartStorageKey, JSON.stringify(cart))
  }, [cart])

  const addToCart = (product) => {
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

  if (page === 'admin') return <Admin />

  const views = {
    home: <Home products={products} onAdd={addToCart} />,
    productos: <Productos products={products} onAdd={addToCart} />,
    carrito: <Carrito cart={cart} onChangeQuantity={changeQuantity} />,
    nosotros: <Nosotros />,
    blog: <Blog />,
    contacto: <Contacto />,
    login: <IniciarSesion />,
    registro: <Registro />,
  }

  return (
    <>
      <Header cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)} />
      {views[page]}
      <Footer />
    </>
  )
}

export default App
