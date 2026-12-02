import FormPage from './FormPage.jsx'

const fields = [
  { name: 'email', label: 'Correo electrónico', type: 'email', required: true, autoComplete: 'email', full: true },
  { name: 'password', label: 'Contraseña', type: 'password', required: true, minLength: 6, autoComplete: 'current-password', full: true },
]

export default function IniciarSesion() {
  return (
    <main className="section">
      <div className="container form-page-container">
        <FormPage title="Iniciar sesión" fields={fields} submitLabel="Ingresar" />
          <p>¿No tienes cuenta? <a href="/registro">Crear cuenta</a></p>
      </div>
    </main>
  )
}
