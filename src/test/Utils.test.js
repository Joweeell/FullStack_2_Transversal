import { describe, expect, it } from 'vitest'
import { formatCLP } from '../utils/format.js'
import { orderStatusLabel } from '../utils/orderStatus.js'

describe('Formato de precios', () => {
  it('formatea precios en pesos chilenos', () => {
    expect(formatCLP(15192)).toBe('$15.192')
  })

  it('formatea un precio de cero pesos', () => {
    expect(formatCLP(0)).toBe('$0')
  })

  it('redondea valores decimales', () => {
    expect(formatCLP(14441.5)).toBe('$14.442')
  })
})

describe('Estados de pedidos', () => {
  it.each([
    ['PENDING', 'Pendiente'],
    ['CONFIRMED', 'Confirmado'],
    ['PREPARING', 'En preparacion'],
    ['DELIVERED', 'Entregado'],
    ['CANCELLED', 'Cancelado'],
    ['UNKNOWN', 'UNKNOWN']
  ])('traduce %s', (status, expected) => {
    expect(orderStatusLabel(status)).toBe(expected)
  })
})