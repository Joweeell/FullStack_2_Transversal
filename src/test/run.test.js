import { describe, expect, it } from 'vitest'
import { isValidRun } from '../utils/run.js'

describe('Validacion de RUN chileno', () => {

  it('acepta un RUN con digito verificador correcto', () => {
    expect(isValidRun('123456785')).toBe(true)
  })

  it('rechaza un digito verificador incorrecto', () => {
    expect(isValidRun('123456789')).toBe(false)
  })

  it('rechaza un RUN vacio', () => {
    expect(isValidRun('')).toBe(false)
  })

  it('rechaza letras invalidas', () => {
    expect(isValidRun('ABCDEFGH')).toBe(false)
  })

  it('rechaza un RUN compuesto por ceros', () => {
    expect(isValidRun('000000000')).toBe(false)
  })

  it('rechaza puntos y guiones', () => {
    expect(isValidRun('12.345.678-5')).toBe(false)
  })

  it('acepta el digito verificador K', () => {
    expect(isValidRun('10000013K')).toBe(true)
  })

  it('rechaza un RUN demasiado corto', () => {
    expect(isValidRun('123')).toBe(false)
  })
})