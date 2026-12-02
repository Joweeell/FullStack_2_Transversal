import { useState } from 'react'

function getError(field, value) {
  if (field.required && !value.trim()) return 'Este campo es obligatorio.'
  if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(value)) {
    return 'Ingresa un correo válido.'
  }
  if (field.minLength && value.length < field.minLength) {
    return `Debe tener al menos ${field.minLength} caracteres.`
  }
  if (field.type === 'tel' && value && !/^(\+?56)?\s?9\d{8}$/.test(value.replace(/[\s-]/g, ''))) {
    return 'Ingresa un teléfono chileno válido.'
  }
  return ''
}

export default function FormPage({ title, fields, submitLabel }) {
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')

  const validate = (field, value) => {
    const error = getError(field, value)
    setErrors((current) => ({ ...current, [field.name]: error }))
    return error
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const nextErrors = Object.fromEntries(fields.map((field) => [
      field.name,
      getError(field, String(formData.get(field.name) || '')),
    ]))
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) {
      setMessage('Revisa los campos marcados antes de continuar.')
      event.currentTarget.querySelector('[aria-invalid="true"]')?.focus()
      return
    }
    setMessage('Formulario enviado correctamente.')
    event.currentTarget.reset()
  }

  return (
    <div className="card">
      <h1>{title}</h1>
      {message && <div className="alert show" role="status">{message}</div>}
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          {fields.map((field) => (
            <div className={`form-field${field.full ? ' full' : ''}`} key={field.name}>
              <label htmlFor={field.name}>{field.label}</label>
              {field.type === 'textarea' ? (
                <textarea
                  id={field.name}
                  name={field.name}
                  rows={5}
                  required={field.required}
                  minLength={field.minLength}
                  aria-invalid={Boolean(errors[field.name])}
                  onBlur={(event) => validate(field, event.target.value)}
                  onChange={(event) => errors[field.name] && validate(field, event.target.value)}
                />
              ) : (
                <input
                  id={field.name}
                  name={field.name}
                  type={field.type || 'text'}
                  required={field.required}
                  minLength={field.minLength}
                  autoComplete={field.autoComplete}
                  aria-invalid={Boolean(errors[field.name])}
                  onBlur={(event) => validate(field, event.target.value)}
                  onChange={(event) => errors[field.name] && validate(field, event.target.value)}
                />
              )}
              <span className="field-error" role="alert">{errors[field.name]}</span>
            </div>
          ))}
          <div className="form-field full">
            <button className="button" type="submit">{submitLabel}</button>
          </div>
        </div>
      </form>
    </div>
  )
}
