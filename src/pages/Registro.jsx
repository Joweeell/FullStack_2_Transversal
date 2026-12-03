import FormPage from './FormPage.jsx'
import { api } from '../services/api.js'

const fields = [
  { name: 'name', label: 'Nombre', required: true, autoComplete: 'given-name' },
  { name: 'lastname', label: 'Apellidos', required: true, autoComplete: 'family-name' },
  { name: 'email', label: 'Correo', type: 'email', required: true, autoComplete: 'email' },
  { name: 'phone', label: 'Teléfono', type: 'tel', required: true, autoComplete: 'tel' },
  { name: 'password', label: 'Contraseña (mínimo 8 caracteres)', type: 'password', required: true, minLength: 8, autoComplete: 'new-password' },
  { name: 'birthdate', label: 'Fecha de nacimiento', type: 'date', required: true, autoComplete: 'bday' },
]

export default function Registro() {
  return (
    <main className="section">
      <div className="container form-page-container form-page-wide">
        <FormPage
          title="Crear cuenta"
          fields={fields}
          submitLabel="Registrarme"
          successMessage="Cuenta creada. Ahora puedes iniciar sesión."
          onSubmit={async (values) => {
            await api.register(values)
            window.setTimeout(() => window.location.assign('/iniciar-sesion'), 1000)
          }}
        />
      </div>
    </main>
  )
}
