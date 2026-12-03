const apiBaseUrl = import.meta.env.VITE_API_URL || '/api'

let csrfToken = ''

async function readJson(response) {
  if (response.status === 204) return null
  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    throw new Error('El servidor devolvió una respuesta inesperada.')
  }
  return response.json()
}

async function getCsrfToken(forceRefresh = false) {
  if (csrfToken && !forceRefresh) return csrfToken
  const response = await fetch(`${apiBaseUrl}/auth/csrf`, { credentials: 'include' })
  const data = await readJson(response)
  if (!response.ok || !data?.token) {
    throw new Error('No se pudo iniciar una solicitud segura. Inténtalo nuevamente.')
  }
  csrfToken = data.token
  return csrfToken
}

async function request(path, { method = 'GET', body, form = false } = {}) {
  const headers = {}
  let requestBody

  if (method !== 'GET' && method !== 'HEAD') {
    headers['X-XSRF-TOKEN'] = await getCsrfToken()
    if (body !== undefined) {
      if (form) {
        headers['Content-Type'] = 'application/x-www-form-urlencoded'
        requestBody = body
      } else {
        headers['Content-Type'] = 'application/json'
        requestBody = JSON.stringify(body)
      }
    }
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    method,
    headers,
    body: requestBody,
    credentials: 'include',
  })
  const data = await readJson(response)
  if (!response.ok) {
    const error = new Error(data?.message || 'No se pudo completar la solicitud.')
    error.status = response.status
    throw error
  }
  return data
}

export const api = {
  products: () => request('/products'),
  categories: () => request('/categories'),
  register: (data) => request('/auth/register', { method: 'POST', body: data }),
  login: async (email, password) => {
    const form = new URLSearchParams({ email, password })
    const result = await request('/auth/login', { method: 'POST', body: form, form: true })
    csrfToken = ''
    await getCsrfToken(true)
    return result
  },
  me: () => request('/auth/me'),
  logout: async () => {
    const result = await request('/auth/logout', { method: 'POST' })
    csrfToken = ''
    return result
  },
  createOrder: (data) => request('/orders', { method: 'POST', body: data }),
  customerOrders: () => request('/orders'),
  seller: {
    products: () => request('/seller/products'),
    orders: () => request('/seller/orders'),
    order: (id) => request(`/seller/orders/${id}`),
  },
  admin: {
    dashboard: () => request('/admin/dashboard'),
    products: () => request('/admin/products'),
    createProduct: (data) => request('/admin/products', { method: 'POST', body: data }),
    updateProduct: (id, data) => request(`/admin/products/${id}`, { method: 'PUT', body: data }),
    archiveProduct: (id) => request(`/admin/products/${id}`, { method: 'DELETE' }),
    categories: () => request('/admin/categories'),
    createCategory: (data) => request('/admin/categories', { method: 'POST', body: data }),
    updateCategory: (id, data) => request(`/admin/categories/${id}`, { method: 'PUT', body: data }),
    deleteCategory: (id) => request(`/admin/categories/${id}`, { method: 'DELETE' }),
    users: () => request('/admin/users'),
    updateUser: (id, data) => request(`/admin/users/${id}`, { method: 'PUT', body: data }),
    disableUser: (id) => request(`/admin/users/${id}`, { method: 'DELETE' }),
    orders: () => request('/admin/orders'),
    updateOrderStatus: (id, status) => request(`/admin/orders/${id}/status`, { method: 'PUT', body: { status } }),
  },
}
