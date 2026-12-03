import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Carrito from '../pages/Carrito.jsx'

describe('Carrito checkout', () => {
  it('sends only product ids and quantities, then clears the cart on success', async () => {
    const onCheckout = vi.fn().mockResolvedValue({ id: 42 })
    const onClearCart = vi.fn()
    const cart = [{ id: 7, name: 'Pie de Limón', price: 11990, image: '/pie.jpg', quantity: 2 }]
    render(
      <Carrito
        cart={cart}
        user={{ id: 1, role: 'CUSTOMER' }}
        onChangeQuantity={vi.fn()}
        onCheckout={onCheckout}
        onClearCart={onClearCart}
      />,
    )

    fireEvent.change(screen.getByLabelText('Dirección'), { target: { value: 'Av. Central 123' } })
    fireEvent.change(screen.getByLabelText('Teléfono de contacto'), { target: { value: '+56912345678' } })
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar pedido' }))

    await waitFor(() => expect(onCheckout).toHaveBeenCalledWith({
      shippingAddress: 'Av. Central 123',
      contactPhone: '+56912345678',
      items: [{ productId: 7, quantity: 2 }],
    }))
    expect(onClearCart).toHaveBeenCalledOnce()
    expect(await screen.findByRole('status')).toHaveTextContent('Pedido #42 creado correctamente.')
  })

  it('keeps the cart and reports checkout failures', async () => {
    const onCheckout = vi.fn().mockRejectedValue(new Error('Stock insuficiente.'))
    const onClearCart = vi.fn()
    render(
      <Carrito
        cart={[{ id: 7, name: 'Pie de Limón', price: 11990, image: '/pie.jpg', quantity: 1 }]}
        user={{ id: 1, role: 'CUSTOMER' }}
        onChangeQuantity={vi.fn()}
        onCheckout={onCheckout}
        onClearCart={onClearCart}
      />,
    )

    fireEvent.change(screen.getByLabelText('Dirección'), { target: { value: 'Av. Central 123' } })
    fireEvent.change(screen.getByLabelText('Teléfono de contacto'), { target: { value: '+56912345678' } })
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar pedido' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Stock insuficiente.')
    expect(onClearCart).not.toHaveBeenCalled()
  })
})
