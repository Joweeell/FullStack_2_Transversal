import FormPage from './FormPage.jsx'

const fields = [
  { name: 'name', label: 'Nombre', required: true, autoComplete: 'given-name' },
  { name: 'lastname', label: 'Apellidos', required: true, autoComplete: 'family-name' },
  { name: 'email', label: 'Correo', type: 'email', required: true, autoComplete: 'email' },
  { name: 'phone', label: 'Teléfono', type: 'tel', required: true, autoComplete: 'tel' },
  { name: 'password', label: 'Contraseña', type: 'password', required: true, minLength: 6, autoComplete: 'new-password' },
  { name: 'birthdate', label: 'Fecha de nacimiento', type: 'date', required: true, autoComplete: 'bday' },
]

export default function Registro() {
  return (
    <main className="section">
      <div className="container form-page-container form-page-wide">
        <FormPage title="Crear cuenta" fields={fields} submitLabel="Registrarme" />
      </div>
    </main>
  )
}
