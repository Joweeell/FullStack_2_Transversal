import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../services/api.js'
import LocationFields from '../components/LocationFields.jsx'
import { isValidRun } from '../utils/run.js'

const initialForm = {
  run: '',
  name: '',
  lastname: '',
  email: '',
  phone: '',
  birthdate: '',
  region: '',
  comuna: '',
  address: '',
  password: '',
  confirmPassword: ''
}

export default function Registro() {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const change = e => {
    setForm(previous => ({
      ...previous,
      [e.target.name]: e.target.value
    }))
  }

  const submit = async e => {
    e.preventDefault()
    setError('')

    if (!isValidRun(form.run)) {
      setError('El RUN ingresado no es valido.')
      return
    }

    if (!/^[^\s@]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/i.test(form.email)) {
      setError('Solo se permiten correos Duoc, Profesor Duoc y Gmail.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Las contrasenas no coinciden.')
      return
    }

    if (form.birthdate && new Date(form.birthdate + 'T00:00:00') >= new Date()) {
      setError('La fecha de nacimiento debe ser anterior a hoy.')
      return
    }

    setSaving(true)

    try {
      const { confirmPassword, ...payload } = form

      await api.register({
        ...payload,
        run: form.run.toUpperCase(),
        email: form.email.toLowerCase(),
        birthdate: form.birthdate || null
      })

      navigate('/iniciar-sesion', { replace: true })
    } catch (e) {
      setError(e.message || 'No se pudo crear la cuenta.')
    } finally {
      setSaving(false)
    }
  }

  const fields = [
    { name: 'run', label: 'RUN sin puntos ni guion', minLength: 7, maxLength: 9 },
    { name: 'name', label: 'Nombre', maxLength: 50, autoComplete: 'given-name' },
    { name: 'lastname', label: 'Apellidos', maxLength: 100, autoComplete: 'family-name' },
    { name: 'email', label: 'Correo electronico', type: 'email', maxLength: 100, autoComplete: 'email' },
    { name: 'phone', label: 'Telefono', type: 'tel', pattern: '(\\+?56)?9[0-9]{8}', autoComplete: 'tel' },
    { name: 'birthdate', label: 'Fecha de nacimiento (opcional)', type: 'date', optional: true }
  ]

  return (
    <main className="section">
      <div className="container form-page-container form-page-wide">
        <div className="card">
          <h1>Crear cuenta</h1>
          <p>Registrate para realizar compras en Mil Sabores.</p>

          {error && (
            <div className="alert show error" role="alert">
              {error}
            </div>
          )}

          <form className="registration-form" onSubmit={submit}>
            {fields.map(field => (
              <label key={field.name}>
                {field.label}
                <input
                  name={field.name}
                  type={field.type || 'text'}
                  required={!field.optional}
                  minLength={field.minLength}
                  maxLength={field.maxLength}
                  pattern={field.pattern}
                  autoComplete={field.autoComplete}
                  value={form[field.name]}
                  onChange={change}
                />
              </label>
            ))}

            <LocationFields
              region={form.region}
              comuna={form.comuna}
              onChange={(region, comuna) =>
                setForm(previous => ({ ...previous, region, comuna }))
              }
            />

            <label className="registration-wide">
              Direccion
              <input
                name="address"
                required
                maxLength={300}
                autoComplete="street-address"
                value={form.address}
                onChange={change}
              />
            </label>

            <label>
              Contrasena (4 a 10 caracteres)
              <input
                name="password"
                type="password"
                required
                minLength={4}
                maxLength={10}
                autoComplete="new-password"
                value={form.password}
                onChange={change}
              />
            </label>

            <label>
              Confirmar contrasena
              <input
                name="confirmPassword"
                type="password"
                required
                minLength={4}
                maxLength={10}
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={change}
              />
            </label>

            <div className="registration-wide">
              <button className="button" disabled={saving}>
                {saving ? 'Registrando...' : 'Crear cuenta'}
              </button>

              <p className="mt-3">
                Ya tienes cuenta? <Link to="/iniciar-sesion">Inicia sesion</Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </main>
  )
}