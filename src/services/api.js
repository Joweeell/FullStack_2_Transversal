const apiBaseUrl = import.meta.env.VITE_API_URL || '/api'

let accessToken = ''
let csrfToken = ''
let refreshPromise = null

async function readJson(response) {
  if (response.status === 204) return null

  const contentType = response.headers.get('content-type') || ''
  const text = await response.text()

  if (!text.trim()) return null

  if (!contentType.includes('application/json')) {
    const error = new Error('El servidor devolvio una respuesta inesperada.')
    error.status = response.status
    throw error
  }

  return JSON.parse(text)
}


async function getCsrfToken(forceRefresh = false) {
  if (csrfToken && !forceRefresh) return csrfToken

  const response = await fetch(`${apiBaseUrl}/auth/csrf`, {
    credentials: 'include',
  })

  const data = await readJson(response)

  if (!response.ok || !data?.token) {
    throw new Error('No se pudo iniciar una solicitud segura.')
  }

  csrfToken = data.token
  return csrfToken
}

function clearAuth() {
  accessToken = ''
  csrfToken = ''
}

async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    try {
      const csrf = await getCsrfToken(true)

      const response = await fetch(`${apiBaseUrl}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'X-XSRF-TOKEN': csrf,
        },
      })

      const data = await readJson(response)

      if (!response.ok || !data?.accessToken) {
        clearAuth()
        const error = new Error('Tu sesion ha expirado.')
        error.status = response.status
        throw error
      }

      accessToken = data.accessToken
      return data
    } finally {
      refreshPromise = null
    }
  })()

  return refreshPromise
}

async function request(path, { method = 'GET', body, retry = true } = {}) {
  const headers = {}
  let requestBody
  const sentToken = accessToken

  if (sentToken) {
    headers.Authorization = `Bearer ${sentToken}`
  }

  if (method !== 'GET' && method !== 'HEAD') {
    headers['X-XSRF-TOKEN'] = await getCsrfToken(true)
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    requestBody = JSON.stringify(body)
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    method,
    headers,
    body: requestBody,
    credentials: 'include',
  })

  const excludedPaths = [
    '/auth/login',
    '/auth/register',
    '/auth/refresh',
    '/auth/logout',
  ]

  if (
    response.status === 401 &&
    retry &&
    !excludedPaths.includes(path)
  ) {
    if (!accessToken || accessToken === sentToken) {
      await refreshAccessToken()
    }

    return request(path, {
      method,
      body,
      retry: false,
    })
  }

  const data = await readJson(response)

  if (!response.ok) {
    const error = new Error(
      data?.message || 'No se pudo completar la solicitud.'
    )
    error.status = response.status
    throw error
  }

  return data
}

export const api = {
  offers: () => request('/products/offers'),

  contact: (data) => request('/contact', {
    method: 'POST',
    body: data,
    retry: false
  }),

  products: () => request('/products'),

  product: (id) => request(`/products/${id}`),

  categories: () => request('/categories'),

  register: (data) =>
    request('/auth/register', {
      method: 'POST',
      body: data,
    }),

  login: async (email, password) => {
    const result = await request('/auth/login', {
      method: 'POST',
      body: { email, password },
      retry: false,
    })

    accessToken = result.accessToken
    csrfToken = ''

    return {
      ...result,
      authenticated: true,
    }
  },

  me: () => request('/auth/me'),

  refresh: () => refreshAccessToken(),

  logout: async () => {
    if (refreshPromise) {
      try {
        await refreshPromise
      } catch {
        // Continuar con el cierre de sesion.
      }
    }

    const csrf = await getCsrfToken(true)

    const response = await fetch(`${apiBaseUrl}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'X-XSRF-TOKEN': csrf,
        ...(accessToken
          ? { Authorization: `Bearer ${accessToken}` }
          : {}),
      },
    })

    if (!response.ok) {
      const error = new Error(
        `No se pudo cerrar la sesion. HTTP ${response.status}`
      )
      error.status = response.status
      throw error
    }

    clearAuth()
  },

  startPayment: (data) =>
    request('/payments/start', {
      method: 'POST',
      body: data,
    }),

  paymentResult: (id) =>
    request(`/payments/${id}`),

  createOrder: (data) =>
    request('/orders', {
      method: 'POST',
      body: data,
    }),

  customerOrders: () => request('/orders'),

  seller: {
    products: () => request('/seller/products'),

    product: (id) => request(`/seller/products/${id}`),

    orders: () => request('/seller/orders'),

    order: (id) => request(`/seller/orders/${id}`),
  },

  admin: {
    uploadImage: (file) => {
      const data = new FormData()
      data.append('file', file)

      return request('/admin/images', {
        method: 'POST',
        body: data,
      })
    },

    messages: () => request('/admin/messages'),

    reviewMessage: (id) => request(`/admin/messages/${id}/review`, {
      method: 'PUT'
    }),

    dashboard: () => request('/admin/dashboard'),

    products: () => request('/admin/products'),
    product: (id) => request(`/admin/products/${id}`),

    createProduct: (data) =>
      request('/admin/products', {
        method: 'POST',
        body: data,
      }),

    updateProduct: (id, data) =>
      request(`/admin/products/${id}`, {
        method: 'PUT',
        body: data,
      }),

    archiveProduct: (id) =>
      request(`/admin/products/${id}`, {
        method: 'DELETE',
      }),

    categories: () => request('/admin/categories'),

    createCategory: (data) =>
      request('/admin/categories', {
        method: 'POST',
        body: data,
      }),

    updateCategory: (id, data) =>
      request(`/admin/categories/${id}`, {
        method: 'PUT',
        body: data,
      }),

    deleteCategory: (id) =>
      request(`/admin/categories/${id}`, {
        method: 'DELETE',
      }),

    users: () => request('/admin/users'),
    user: (id) => request(`/admin/users/${id}`),

    createUser: (data) =>
      request('/admin/users', {
        method: 'POST',
        body: data,
      }),

    updateUserProfile: (id, data) =>
      request(`/admin/users/${id}/profile`, {
        method: 'PUT',
        body: data,
      }),


    updateUser: (id, data) =>
      request(`/admin/users/${id}`, {
        method: 'PUT',
        body: data,
      }),

    disableUser: (id) =>
      request(`/admin/users/${id}`, {
        method: 'DELETE',
      }),

    orders: () => request('/admin/orders'),

    updateOrderStatus: (id, status) =>
      request(`/admin/orders/${id}/status`, {
        method: 'PUT',
        body: { status },
      }),
  },
}
