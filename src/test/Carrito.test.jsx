import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import Carrito from '../pages/Carrito.jsx'

const customer = {
  id: 1,
  role: 'CUSTOMER',
  address: 'Av. Central 123',
  phone: '+56912345678',
  region: 'Metropolitana',
  comuna: 'La Florida'
}

const product = {
  id: 7,
  name: 'Pie de Limón',
  price: 11990,
  image: '/pie.jpg',
  stock: 20,
  active: true,
  quantity: 2
}

function renderCart(onCheckout, onClearCart) {
  return render(
    <MemoryRouter>
      <Carrito
        cart={[product]}
        user={customer}
        onChangeQuantity={vi.fn()}
        onCheckout={onCheckout}
        onClearCart={onClearCart}
      />
    </MemoryRouter>
  )
}

describe('Carrito checkout', () => {

  it('utiliza los datos de entrega del cliente registrado', async () => {
    renderCart(vi.fn(), vi.fn())

    expect(await screen.findByDisplayValue('Av. Central 123'))
      .toBeInTheDocument()

    expect(screen.getByDisplayValue('+56912345678'))
      .toBeInTheDocument()

    expect(screen.getByDisplayValue('Metropolitana'))
      .toBeInTheDocument()

    expect(screen.getByDisplayValue('La Florida'))
      .toBeInTheDocument()
  })

  it('envia los datos correctos y limpia el carrito al comprar', async () => {
    const onCheckout = vi.fn().mockResolvedValue({
      id: 42,
      total: 23980
    })

    const onClearCart = vi.fn()

    renderCart(onCheckout, onClearCart)

    fireEvent.click(screen.getByRole('button', {
      name: 'Confirmar pedido'
    }))

    await waitFor(() => expect(onCheckout).toHaveBeenCalledWith({
      shippingAddress: 'Av. Central 123, La Florida, Metropolitana',
      contactPhone: '+56912345678',
      items: [{ productId: 7, quantity: 2 }]
    }))

    expect(onClearCart).toHaveBeenCalledOnce()

    expect(await screen.findByRole('status'))
      .toHaveTextContent('Pedido #42 creado correctamente.')
  })

  it('conserva el carrito cuando falla una compra', async () => {
    const onCheckout = vi.fn().mockRejectedValue(
      new Error('Stock insuficiente.')
    )

    const onClearCart = vi.fn()

    renderCart(onCheckout, onClearCart)

    fireEvent.click(screen.getByRole('button', {
      name: 'Confirmar pedido'
    }))

    expect(await screen.findByRole('alert'))
      .toHaveTextContent('Stock insuficiente.')

    expect(onClearCart).not.toHaveBeenCalled()
  })
})