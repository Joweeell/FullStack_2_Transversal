import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import FormPage from '../pages/FormPage.jsx'

const fields = [
  { name: 'email', label: 'Correo', type: 'email', required: true },
  { name: 'password', label: 'Contraseña', type: 'password', required: true, minLength: 8 },
]

describe('FormPage', () => {
  it('prevents submission and reports invalid fields', async () => {
    const onSubmit = vi.fn()
    render(<FormPage title="Acceso" fields={fields} submitLabel="Ingresar" onSubmit={onSubmit} />)

    fireEvent.change(screen.getByLabelText('Correo'), { target: { value: 'correo-invalido' } })
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: '123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }))

    expect(await screen.findByText('Revisa los campos marcados antes de continuar.')).toBeInTheDocument()
    expect(screen.getByText('Ingresa un correo válido.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits valid values and shows success feedback', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<FormPage title="Acceso" fields={fields} submitLabel="Ingresar" onSubmit={onSubmit} successMessage="Sesión iniciada." />)

    fireEvent.change(screen.getByLabelText('Correo'), { target: { value: 'cliente@example.cl' } })
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'clave-segura-123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }))

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({
      email: 'cliente@example.cl',
      password: 'clave-segura-123',
    }))
    expect(await screen.findByRole('status')).toHaveTextContent('Sesión iniciada.')
  })
})
