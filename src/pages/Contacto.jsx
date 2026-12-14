import FormPage from './FormPage.jsx'
import { PageHeading } from './Shared.jsx'
import { api } from '../services/api.js'

const fields = [
  {
    name: 'name',
    label: 'Nombre',
    required: true,
    maxLength: 100,
    autoComplete: 'name'
  },
  {
    name: 'email',
    label: 'Correo',
    type: 'email',
    required: true,
    maxLength: 100,
    autoComplete: 'email'
  },
  {
    name: 'message',
    label: 'Mensaje',
    type: 'textarea',
    required: true,
    minLength: 10,
    maxLength: 500,
    full: true
  }
]

export default function Contacto() {
  return (
    <>
      <PageHeading title="Escríbenos" current="Contacto" />

      <main className="section">
        <div className="container form-page-container">
          <FormPage
            title="Envíanos un mensaje"
            fields={fields}
            submitLabel="Enviar mensaje"
            onSubmit={data => api.contact(data)}
            successMessage="Tu mensaje fue recibido correctamente."
          />
        </div>
      </main>
    </>
  )
}