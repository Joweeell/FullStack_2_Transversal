import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import FormPage from './FormPage.jsx'

const fields = [
  {
    name: 'email',
    label: 'Correo electrónico',
    type: 'email',
    required: true,
    autoComplete: 'email',
    full: true
  },
  {
    name: 'password',
    label: 'Contraseña',
    type: 'password',
    required: true,
    minLength: 4,
    autoComplete: 'current-password',
    full: true
  },
]

export default function IniciarSesion({ onLogin }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const handleLogin = async values => {
    const user = await onLogin(values.email, values.password)

    const destinations = {
      ADMIN: '/admin',
      SELLER: '/vendedor',
      CUSTOMER: '/'
    }

    const requestedPath = params.get('next')
    const validPath =
      requestedPath &&
      requestedPath.startsWith('/') &&
      !requestedPath.startsWith('//') &&
      !requestedPath.includes('\\')

    navigate(
      validPath ? requestedPath : destinations[user.role] || '/',
      { replace: true }
    )
  }

  return (
    <main className="section">
      <div className="container form-page-container">
        <FormPage
          title="Iniciar sesión"
          fields={fields}
          submitLabel="Ingresar"
          successMessage="Sesión iniciada."
          onSubmit={handleLogin}
        />
        <p>
          ¿No tienes cuenta? <Link to="/registro">Crear cuenta</Link>
        </p>
      </div>
    </main>
  )
}