import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

let api

function response(data, status = 200, contentType = 'application/json') {
  return {
    status,
    ok: status >= 200 && status < 300,
    headers: {
      get: () => contentType
    },
    text: async () => data === undefined
      ? ''
      : typeof data === 'string'
        ? data
        : JSON.stringify(data)
  }
}

function csrf() {
  fetch.mockResolvedValueOnce(response({ token: 'csrf-test' }))
}

async function login() {
  csrf()

  fetch.mockResolvedValueOnce(response({
    accessToken: 'jwt-test',
    tokenType: 'Bearer',
    user: { id: 1, role: 'ADMIN' }
  }))

  return api.login('admin@duoc.cl', 'Test1234')
}

beforeEach(async () => {
  vi.resetModules()
  vi.stubGlobal('fetch', vi.fn())
  const module = await import('../services/api.js')
  api = module.api
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Autenticacion JWT', () => {

  it('inicia sesion correctamente', async () => {
    const result = await login()

    expect(result.authenticated).toBe(true)
    expect(result.accessToken).toBe('jwt-test')
    expect(result.user.role).toBe('ADMIN')

    const [url, options] = fetch.mock.calls[1]

    expect(url).toMatch(/\/auth\/login$/)
    expect(options.method).toBe('POST')
    expect(options.credentials).toBe('include')
    expect(options.headers['X-XSRF-TOKEN']).toBe('csrf-test')
  })

  it('incluye JWT en solicitudes autenticadas', async () => {
    await login()

    fetch.mockResolvedValueOnce(response({
      id: 1,
      role: 'ADMIN'
    }))

    await api.me()

    expect(fetch.mock.calls[2][1].headers.Authorization)
      .toBe('Bearer jwt-test')
  })

  it('rechaza credenciales incorrectas sin renovar token', async () => {
    csrf()

    fetch.mockResolvedValueOnce(response({
      message: 'Credenciales incorrectas'
    }, 401))

    await expect(api.login('admin@duoc.cl', 'incorrecta'))
      .rejects.toMatchObject({
        message: 'Credenciales incorrectas',
        status: 401
      })

    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('renueva JWT cuando recibe HTTP 401', async () => {
    await login()

    fetch.mockResolvedValueOnce(response({}, 401))
    csrf()

    fetch.mockResolvedValueOnce(response({
      accessToken: 'jwt-renovado'
    }))

    fetch.mockResolvedValueOnce(response({
      id: 1,
      role: 'ADMIN'
    }))

    await expect(api.me()).resolves.toMatchObject({
      role: 'ADMIN'
    })

    expect(fetch.mock.calls[4][0]).toMatch(/\/auth\/refresh$/)

    expect(fetch.mock.calls[5][1].headers.Authorization)
      .toBe('Bearer jwt-renovado')
  })

  it('recupera sesion despues de recargar la pagina', async () => {
    fetch.mockResolvedValueOnce(response({}, 401))
    csrf()

    fetch.mockResolvedValueOnce(response({
      accessToken: 'jwt-recuperado'
    }))

    fetch.mockResolvedValueOnce(response({
      id: 1,
      role: 'CUSTOMER'
    }))

    await expect(api.me()).resolves.toMatchObject({
      role: 'CUSTOMER'
    })

    expect(fetch.mock.calls[3][1].headers.Authorization)
      .toBe('Bearer jwt-recuperado')
  })

  it('informa cuando la sesion ha expirado', async () => {
    csrf()
    fetch.mockResolvedValueOnce(response({}, 401))

    await expect(api.refresh()).rejects.toMatchObject({
      message: 'Tu sesion ha expirado.',
      status: 401
    })
  })

  it('evita solicitudes simultaneas de renovacion', async () => {
    csrf()

    fetch.mockResolvedValueOnce(response({
      accessToken: 'jwt-nuevo'
    }))

    const results = await Promise.all([
      api.refresh(),
      api.refresh(),
      api.refresh()
    ])

    expect(fetch).toHaveBeenCalledTimes(2)

    results.forEach(result => {
      expect(result.accessToken).toBe('jwt-nuevo')
    })
  })

  it('cierra sesion y elimina JWT de memoria', async () => {
    await login()
    csrf()

    fetch.mockResolvedValueOnce(response(undefined, 204))

    await api.logout()

    fetch.mockResolvedValueOnce(response([]))
    await api.products()

    const [, options] = fetch.mock.calls[4]

    expect(options.headers.Authorization).toBeUndefined()
  })

  it('informa errores al cerrar sesion', async () => {
    csrf()
    fetch.mockResolvedValueOnce(response({}, 500))

    await expect(api.logout()).rejects.toMatchObject({
      status: 500
    })
  })
})

describe('Manejo de respuestas HTTP', () => {

  it('procesa respuestas sin contenido HTTP 204', async () => {
    csrf()
    fetch.mockResolvedValueOnce(response(undefined, 204))

    await expect(api.admin.archiveProduct(1))
      .resolves.toBeNull()
  })

  it('procesa respuestas HTTP 200 vacias', async () => {
    csrf()
    fetch.mockResolvedValueOnce(response(undefined))

    await expect(api.admin.archiveProduct(1))
      .resolves.toBeNull()
  })

  it('rechaza respuestas HTML inesperadas', async () => {
    fetch.mockResolvedValueOnce(
      response('<html>Error</html>', 200, 'text/html')
    )

    await expect(api.products()).rejects.toMatchObject({
      message: 'El servidor devolvio una respuesta inesperada.'
    })
  })

  it('informa errores de permisos HTTP 403', async () => {
    fetch.mockResolvedValueOnce(response({
      message: 'Acceso denegado'
    }, 403))

    await expect(api.admin.dashboard()).rejects.toMatchObject({
      status: 403,
      message: 'Acceso denegado'
    })
  })

  it('utiliza mensaje generico cuando no existe detalle', async () => {
    fetch.mockResolvedValueOnce(response({}, 500))

    await expect(api.products()).rejects.toMatchObject({
      status: 500,
      message: 'No se pudo completar la solicitud.'
    })
  })

  it('rechaza solicitudes sin token CSRF', async () => {
    fetch.mockResolvedValueOnce(response({}))

    await expect(api.contact({ message: 'Consulta' }))
      .rejects.toThrow('No se pudo iniciar una solicitud segura.')

    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('propaga errores de conexion', async () => {
    fetch.mockRejectedValueOnce(new Error('Error de red'))

    await expect(api.products()).rejects.toThrow('Error de red')
  })
})

describe('Endpoints de lectura', () => {

  const endpoints = [
    ['catalogo', a => a.products(), '/products'],
    ['producto', a => a.product(7), '/products/7'],
    ['ofertas', a => a.offers(), '/products/offers'],
    ['categorias', a => a.categories(), '/categories'],
    ['pedidos cliente', a => a.customerOrders(), '/orders'],
    ['productos vendedor', a => a.seller.products(), '/seller/products'],
    ['detalle vendedor', a => a.seller.product(7), '/seller/products/7'],
    ['pedidos vendedor', a => a.seller.orders(), '/seller/orders'],
    ['pedido vendedor', a => a.seller.order(2), '/seller/orders/2'],
    ['dashboard', a => a.admin.dashboard(), '/admin/dashboard'],
    ['productos admin', a => a.admin.products(), '/admin/products'],
    ['producto admin', a => a.admin.product(7), '/admin/products/7'],
    ['categorias admin', a => a.admin.categories(), '/admin/categories'],
    ['usuarios admin', a => a.admin.users(), '/admin/users'],
    ['usuario admin', a => a.admin.user(3), '/admin/users/3'],
    ['pedidos admin', a => a.admin.orders(), '/admin/orders'],
    ['mensajes admin', a => a.admin.messages(), '/admin/messages']
  ]

  it.each(endpoints)('consulta %s', async (_, invoke, path) => {
    const result = { test: true }

    fetch.mockResolvedValueOnce(response(result))

    await expect(invoke(api)).resolves.toEqual(result)

    const [url, options] = fetch.mock.calls[0]

    expect(url.endsWith(path)).toBe(true)
    expect(options.method).toBe('GET')
    expect(options.credentials).toBe('include')
  })
})

describe('Endpoints de escritura y CRUD', () => {

  const data = { name: 'Prueba' }

  const endpoints = [
    ['registro', a => a.register(data), '/auth/register', 'POST', data],
    ['contacto', a => a.contact(data), '/contact', 'POST', data],
    ['pedido', a => a.createOrder(data), '/orders', 'POST', data],
    ['crear producto', a => a.admin.createProduct(data), '/admin/products', 'POST', data],
    ['editar producto', a => a.admin.updateProduct(1, data), '/admin/products/1', 'PUT', data],
    ['archivar producto', a => a.admin.archiveProduct(1), '/admin/products/1', 'DELETE', undefined],
    ['crear categoria', a => a.admin.createCategory(data), '/admin/categories', 'POST', data],
    ['editar categoria', a => a.admin.updateCategory(1, data), '/admin/categories/1', 'PUT', data],
    ['eliminar categoria', a => a.admin.deleteCategory(1), '/admin/categories/1', 'DELETE', undefined],
    ['crear usuario', a => a.admin.createUser(data), '/admin/users', 'POST', data],
    ['editar perfil', a => a.admin.updateUserProfile(1, data), '/admin/users/1/profile', 'PUT', data],
    ['editar usuario', a => a.admin.updateUser(1, data), '/admin/users/1', 'PUT', data],
    ['desactivar usuario', a => a.admin.disableUser(1), '/admin/users/1', 'DELETE', undefined],
    ['estado pedido', a => a.admin.updateOrderStatus(1, 'CONFIRMED'), '/admin/orders/1/status', 'PUT', { status: 'CONFIRMED' }],
    ['revisar mensaje', a => a.admin.reviewMessage(1), '/admin/messages/1/review', 'PUT', undefined]
  ]

  it.each(endpoints)('ejecuta %s', async (_, invoke, path, method, body) => {
    csrf()
    fetch.mockResolvedValueOnce(response({ id: 1 }))

    await expect(invoke(api)).resolves.toEqual({ id: 1 })

    const [url, options] = fetch.mock.calls[1]

    expect(url.endsWith(path)).toBe(true)
    expect(options.method).toBe(method)
    expect(options.credentials).toBe('include')
    expect(options.headers['X-XSRF-TOKEN']).toBe('csrf-test')

    if (body !== undefined) {
      expect(options.headers['Content-Type']).toBe('application/json')
      expect(JSON.parse(options.body)).toEqual(body)
    } else {
      expect(options.body).toBeUndefined()
    }
  })
})