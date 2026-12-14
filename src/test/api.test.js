import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '../services/api.js'

function jsonResponse(data) {
  return {
    status: 200,
    ok: true,
    headers: { get: () => 'application/json' },
    json: async () => data,
    text: async () => JSON.stringify(data),
  }
}

describe('API security integration', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(jsonResponse({ token: 'csrf-token' }))
      .mockResolvedValueOnce(jsonResponse({ id: 42, total: 1000 })))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('sends checkout through the session and includes the CSRF token', async () => {
    const payload = {
      shippingAddress: 'Av. Central 123',
      contactPhone: '+56912345678',
      items: [{ productId: 7, quantity: 2 }],
    }

    await expect(api.createOrder(payload)).resolves.toMatchObject({ id: 42 })

    const [, options] = fetch.mock.calls[1]
    expect(options.credentials).toBe('include')
    expect(options.headers['X-XSRF-TOKEN']).toBe('csrf-token')
    expect(JSON.parse(options.body)).toEqual(payload)
  })
})
