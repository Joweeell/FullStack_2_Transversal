import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Routes, Route } from 'react-router-dom'

import Productos, { PublicProductDetail } from '../pages/Productos.jsx'
import Ofertas from '../pages/Ofertas.jsx'
import Blog, { BlogDetail } from '../pages/Blog.jsx'
import Home from '../pages/Home.jsx'
import Nosotros from '../pages/Nosotros.jsx'
import Contacto from '../pages/Contacto.jsx'
import MisPedidos from '../pages/MisPedidos.jsx'
import IniciarSesion from '../pages/IniciarSesion.jsx'
import Registro from '../pages/Registro.jsx'
import LocationFields from '../components/LocationFields.jsx'
import { api } from '../services/api.js'

vi.mock('../services/api.js', () => ({
  api: {
    product: vi.fn(),
    offers: vi.fn(),
    contact: vi.fn(),
    customerOrders: vi.fn(),
    register: vi.fn()
  }
}))

const cake = {
  id: 1,
  code: 'MS-001',
  name: 'Torta Chocolate',
  category: 'Tortas',
  description: 'Chocolate artesanal',
  price: 8000,
  originalPrice: 10000,
  discountPercent: 20,
  stock: 10,
  active: true,
  image: ''
}

const pie = {
  id: 2,
  code: 'MS-002',
  name: 'Pie de Limon',
  category: 'Tradicional',
  description: 'Postre de limon',
  price: 5000,
  stock: 0,
  active: true
}

const inactive = {
  ...cake,
  id: 3,
  name: 'Producto oculto',
  active: false
}

const products = [cake, pie, inactive]

function mount(component) {
  return render(
    <MemoryRouter>{component}</MemoryRouter>
  )
}

function route(component, path, url) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path={path} element={component} />
      </Routes>
    </MemoryRouter>
  )
}

function change(label, value) {
  fireEvent.change(screen.getByLabelText(label), {
    target: { value }
  })
}

beforeEach(() => {
  vi.resetAllMocks()
})

describe('Catalogo publico', () => {
  it('excluye productos inactivos', () => {
    mount(<Productos products={products} onAdd={vi.fn()} />)
    expect(screen.getByText('Torta Chocolate')).toBeInTheDocument()
    expect(screen.queryByText('Producto oculto')).not.toBeInTheDocument()
  })

  it('busca productos por codigo', () => {
    mount(<Productos products={products} onAdd={vi.fn()} />)
    change('Buscar', 'MS-002')
    expect(screen.getByText('Pie de Limon')).toBeInTheDocument()
    expect(screen.queryByText('Torta Chocolate')).not.toBeInTheDocument()
  })

  it('busca sin distinguir mayusculas ni acentos', () => {
    mount(<Productos products={products} onAdd={vi.fn()} />)
    change('Buscar', 'LIMON')
    expect(screen.getByText('Pie de Limon')).toBeInTheDocument()
  })

  it('filtra por categoria', () => {
    mount(<Productos products={products} onAdd={vi.fn()} />)
    change('Categoría', 'Tortas')
    expect(screen.getByText('Torta Chocolate')).toBeInTheDocument()
    expect(screen.queryByText('Pie de Limon')).not.toBeInTheDocument()
  })

  it('filtra productos disponibles', () => {
    mount(<Productos products={products} onAdd={vi.fn()} />)
    fireEvent.click(screen.getByLabelText('Solo disponibles'))
    expect(screen.queryByText('Pie de Limon')).not.toBeInTheDocument()
  })

  it.each(['asc', 'desc', 'name'])('ordena productos: %s', sort => {
    mount(<Productos products={products} onAdd={vi.fn()} />)
    change('Ordenar por', sort)

    const names = screen.getAllByText(/^(Torta Chocolate|Pie de Limon)$/)
    const expected = sort === 'desc' ? 'Torta Chocolate' : 'Pie de Limon'

    expect(names[0]).toHaveTextContent(expected)
  })

  it('restablece los filtros', () => {
    mount(<Productos products={products} onAdd={vi.fn()} />)
    change('Buscar', 'inexistente')
    expect(screen.getByText('0 productos encontrados')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', {
      name: 'Limpiar filtros'
    }))

    expect(screen.getByText('2 productos encontrados')).toBeInTheDocument()
  })
})

describe('Detalle de producto', () => {
  it('muestra descuento y permite agregar al carrito', async () => {
    api.product.mockResolvedValue(cake)
    const onAdd = vi.fn()

    route(
      <PublicProductDetail onAdd={onAdd} />,
      '/productos/:id',
      '/productos/1'
    )

    expect(await screen.findByText('-20%')).toBeInTheDocument()
    expect(api.product).toHaveBeenCalledWith('1')

    fireEvent.click(screen.getByRole('button', {
      name: 'Añadir al carrito'
    }))

    expect(onAdd).toHaveBeenCalledWith(cake)
    expect(screen.getByRole('status')).toHaveTextContent('Carrito actualizado.')
  })

  it('impide comprar productos agotados', async () => {
    api.product.mockResolvedValue(pie)

    route(
      <PublicProductDetail onAdd={vi.fn()} />,
      '/productos/:id',
      '/productos/2'
    )

    expect(await screen.findByText('Producto agotado')).toBeInTheDocument()
    expect(screen.getByRole('button', {
      name: 'Añadir al carrito'
    })).toBeDisabled()
  })

  it('informa errores del servidor', async () => {
    api.product.mockRejectedValue(new Error('Producto no encontrado'))

    route(
      <PublicProductDetail onAdd={vi.fn()} />,
      '/productos/:id',
      '/productos/99'
    )

    expect(await screen.findByRole('alert'))
      .toHaveTextContent('Producto no encontrado')
  })
})

describe('Ofertas', () => {
  it('muestra promociones disponibles', async () => {
    api.offers.mockResolvedValue([cake])
    mount(<Ofertas onAdd={vi.fn()} />)
    expect(await screen.findByText('Torta Chocolate')).toBeInTheDocument()
  })

  it('informa cuando no existen ofertas', async () => {
    api.offers.mockResolvedValue([])
    mount(<Ofertas onAdd={vi.fn()} />)
    expect(await screen.findByText(
      'Actualmente no hay ofertas disponibles.'
    )).toBeInTheDocument()
  })

  it('informa errores al consultar ofertas', async () => {
    api.offers.mockRejectedValue(new Error('Error de conexion'))
    mount(<Ofertas onAdd={vi.fn()} />)
    expect(await screen.findByRole('alert'))
      .toHaveTextContent('Error de conexion')
  })
})

describe('Paginas informativas', () => {
  it('muestra la pagina de inicio', () => {
    mount(<Home products={[cake]} onAdd={vi.fn()} />)
    expect(screen.getByText('Sabores que cuentan historias')).toBeInTheDocument()
  })

  it('muestra la historia de la pasteleria', () => {
    mount(<Nosotros />)
    expect(screen.getByText('20 años endulzando momentos')).toBeInTheDocument()
  })

  it('muestra los tres articulos del blog', () => {
    mount(<Blog />)
    expect(screen.getAllByRole('link', {
      name: 'Leer artículo'
    })).toHaveLength(3)
  })

  it('abre un articulo existente', () => {
    route(<BlogDetail />, '/blog/:id', '/blog/torta-perfecta')
    expect(screen.getByText(
      'Elegir una torta comienza por conocer la cantidad de invitados y el tipo de celebración.'
    )).toBeInTheDocument()
  })

  it('controla articulos inexistentes', () => {
    route(<BlogDetail />, '/blog/:id', '/blog/inexistente')
    expect(screen.getByText('Artículo no encontrado')).toBeInTheDocument()
  })
})

describe('Contacto', () => {
  function fillContact() {
    change('Nombre', 'Cliente Prueba')
    change('Correo', 'cliente@gmail.com')
    change('Mensaje', 'Consulta sobre una torta de chocolate')
  }

  it('envia un mensaje valido', async () => {
    api.contact.mockResolvedValue({ id: 1 })
    mount(<Contacto />)
    fillContact()

    fireEvent.click(screen.getByRole('button', {
      name: 'Enviar mensaje'
    }))

    expect(await screen.findByRole('status'))
      .toHaveTextContent('Tu mensaje fue recibido correctamente.')

    expect(api.contact).toHaveBeenCalledWith({
      name: 'Cliente Prueba',
      email: 'cliente@gmail.com',
      message: 'Consulta sobre una torta de chocolate'
    })
  })

  it('rechaza mensajes demasiado cortos', async () => {
    mount(<Contacto />)
    fillContact()
    change('Mensaje', 'Hola')

    fireEvent.click(screen.getByRole('button', {
      name: 'Enviar mensaje'
    }))

    expect(screen.getByText('Debe tener al menos 10 caracteres.'))
      .toBeInTheDocument()
    expect(api.contact).not.toHaveBeenCalled()
  })

  it('muestra errores de envio', async () => {
    api.contact.mockRejectedValue(new Error('Servicio no disponible'))
    mount(<Contacto />)
    fillContact()

    fireEvent.click(screen.getByRole('button', {
      name: 'Enviar mensaje'
    }))

    expect(await screen.findByText('Servicio no disponible'))
      .toBeInTheDocument()
  })
})

describe('Regiones y comunas', () => {
  it('deshabilita comuna cuando no hay region', () => {
    mount(<LocationFields region="" comuna="" onChange={vi.fn()} />)
    expect(screen.getByLabelText('Comuna')).toBeDisabled()
  })

  it('reinicia comuna al cambiar region', () => {
    const onChange = vi.fn()

    mount(<LocationFields
      region="Metropolitana"
      comuna="La Florida"
      onChange={onChange}
    />)

    change('Region', 'Valparaíso')
    expect(onChange).toHaveBeenCalledWith('Valparaíso', '')
  })

  it('permite seleccionar una comuna valida', () => {
    const onChange = vi.fn()

    mount(<LocationFields
      region="Metropolitana"
      comuna=""
      onChange={onChange}
    />)

    change('Comuna', 'La Florida')
    expect(onChange).toHaveBeenCalledWith('Metropolitana', 'La Florida')
  })
})

describe('Historial de pedidos', () => {
  const user = { id: 1, role: 'CUSTOMER' }

  it('muestra los pedidos del cliente', async () => {
    api.customerOrders.mockResolvedValue([{
      id: 2,
      status: 'PENDING',
      total: 15192,
      shippingAddress: 'Calle Prueba 123',
      createdAt: '2026-12-14T01:00:00',
      items: [{
        productId: 1,
        productName: 'Torta Mil Hojas',
        quantity: 1,
        unitPrice: 15192
      }]
    }])

    mount(<MisPedidos user={user} authReady={true} />)
    expect(await screen.findByText('Pedido #2')).toBeInTheDocument()
    expect(screen.getByText('Pendiente')).toBeInTheDocument()
  })

  it('muestra historial vacio', async () => {
    api.customerOrders.mockResolvedValue([])
    mount(<MisPedidos user={user} authReady={true} />)
    expect(await screen.findByText('Aún no tienes pedidos.')).toBeInTheDocument()
  })

  it('solicita iniciar sesion', () => {
    mount(<MisPedidos user={null} authReady={true} />)
    expect(screen.getByText(
      'Inicia sesión para consultar tus pedidos.'
    )).toBeInTheDocument()
    expect(api.customerOrders).not.toHaveBeenCalled()
  })

  it('informa errores al cargar pedidos', async () => {
    api.customerOrders.mockRejectedValue(new Error('Error de pedidos'))
    mount(<MisPedidos user={user} authReady={true} />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Error de pedidos')
  })
})

describe('Inicio de sesion', () => {
  it.each([
    ['ADMIN', '/admin'],
    ['SELLER', '/vendedor'],
    ['CUSTOMER', '/']
  ])('redirige correctamente al rol %s', async (role, path) => {
    const onLogin = vi.fn().mockResolvedValue({ role })

    render(
      <MemoryRouter initialEntries={['/iniciar-sesion']}>
        <Routes>
          <Route path="/iniciar-sesion" element={<IniciarSesion onLogin={onLogin} />} />
          <Route path={path} element={<h1>Destino correcto</h1>} />
        </Routes>
      </MemoryRouter>
    )

    change('Correo electrónico', 'cliente@gmail.com')
    change('Contraseña', 'Test1234')

    fireEvent.click(screen.getByRole('button', {
      name: 'Ingresar'
    }))

    expect(await screen.findByText('Destino correcto')).toBeInTheDocument()
    expect(onLogin).toHaveBeenCalledWith('cliente@gmail.com', 'Test1234')
  })

  it('muestra credenciales incorrectas', async () => {
    const onLogin = vi.fn().mockRejectedValue(new Error('Credenciales incorrectas'))

    mount(<IniciarSesion onLogin={onLogin} />)

    change('Correo electrónico', 'cliente@gmail.com')
    change('Contraseña', 'Test1234')

    fireEvent.click(screen.getByRole('button', {
      name: 'Ingresar'
    }))

    expect(await screen.findByText('Credenciales incorrectas')).toBeInTheDocument()
  })
})

describe('Registro de clientes', () => {
  function fillRegistration() {
    change('RUN sin puntos ni guion', '123456785')
    change('Nombre', 'Cliente')
    change('Apellidos', 'Prueba')
    change('Correo electronico', 'cliente@gmail.com')
    change('Telefono', '+56912345678')
    change('Region', 'Metropolitana')
    change('Comuna', 'La Florida')
    change('Direccion', 'Calle Prueba 123')
    change('Contrasena (4 a 10 caracteres)', 'Test1234')
    change('Confirmar contrasena', 'Test1234')
  }

  function submit() {
    fireEvent.submit(screen.getByRole('button', {
      name: 'Crear cuenta'
    }).closest('form'))
  }

  it('registra un cliente con datos validos', async () => {
    api.register.mockResolvedValue({ id: 1 })

    render(
      <MemoryRouter initialEntries={['/registro']}>
        <Routes>
          <Route path="/registro" element={<Registro />} />
          <Route path="/iniciar-sesion" element={<h1>Registro completado</h1>} />
        </Routes>
      </MemoryRouter>
    )

    fillRegistration()
    submit()

    expect(await screen.findByText('Registro completado')).toBeInTheDocument()

    expect(api.register).toHaveBeenCalledWith(expect.objectContaining({
      run: '123456785',
      email: 'cliente@gmail.com',
      birthdate: null,
      comuna: 'La Florida'
    }))
  })

  it('rechaza RUN incorrecto', () => {
    mount(<Registro />)
    fillRegistration()
    change('RUN sin puntos ni guion', '123456789')
    submit()

    expect(screen.getByRole('alert')).toHaveTextContent('El RUN ingresado no es valido.')
    expect(api.register).not.toHaveBeenCalled()
  })

  it('rechaza dominios de correo no permitidos', () => {
    mount(<Registro />)
    fillRegistration()
    change('Correo electronico', 'cliente@hotmail.com')
    submit()

    expect(screen.getByRole('alert')).toHaveTextContent('Solo se permiten correos')
    expect(api.register).not.toHaveBeenCalled()
  })

  it('rechaza contrasenas diferentes', () => {
    mount(<Registro />)
    fillRegistration()
    change('Confirmar contrasena', 'Otra1234')
    submit()

    expect(screen.getByRole('alert')).toHaveTextContent('Las contrasenas no coinciden.')
  })

  it('rechaza fechas de nacimiento futuras', () => {
    mount(<Registro />)
    fillRegistration()
    change('Fecha de nacimiento (opcional)', '2099-01-01')
    submit()

    expect(screen.getByRole('alert')).toHaveTextContent('La fecha de nacimiento debe ser anterior a hoy.')
  })

  it('informa errores de registro', async () => {
    api.register.mockRejectedValue(new Error('Correo registrado'))
    mount(<Registro />)
    fillRegistration()
    submit()

    expect(await screen.findByRole('alert')).toHaveTextContent('Correo registrado')
  })
})