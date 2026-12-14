import { useState, useEffect } from 'react'
import { api } from '../../services/api.js'

export default function Messages() {
  const [messages, setMessages] = useState([])
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState('all')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setMessages(await api.admin.messages())
  }

  useEffect(() => {
    load()
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const review = async id => {
    try {
      setError('')
      const updated = await api.admin.reviewMessage(id)

      setMessages(previous =>
        previous.map(item => item.id === id ? updated : item)
      )

      setSelected(updated)
    } catch (e) {
      setError(e.message)
    }
  }

  const filtered = messages.filter(item =>
    filter === 'all' ||
    (filter === 'pending' && !item.reviewed) ||
    (filter === 'reviewed' && item.reviewed)
  )

  return (
    <section className="card admin-section">
      <h2>Mensajes de contacto</h2>

      <p>{messages.filter(item => !item.reviewed).length} mensajes pendientes</p>

      {error && <p className="alert show error" role="alert">{error}</p>}

      <select aria-label="Filtrar mensajes" value={filter}
        onChange={e => setFilter(e.target.value)}>
        <option value="all">Todos</option>
        <option value="pending">Pendientes</option>
        <option value="reviewed">Revisados</option>
      </select>

      {loading ? <p>Cargando mensajes...</p> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Fecha</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(item => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.email}</td>
                  <td>{new Date(item.createdAt).toLocaleString('es-CL')}</td>
                  <td>{item.reviewed ? 'Revisado' : 'Pendiente'}</td>
                  <td>
                    <button type="button" onClick={() => setSelected(item)}>
                      Ver mensaje
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!filtered.length && <p>No hay mensajes.</p>}
        </div>
      )}

      {selected && (
        <div className="card contact-message-detail">
          <h3>Mensaje #{selected.id}</h3>
          <p><strong>Nombre:</strong> {selected.name}</p>
          <p><strong>Correo:</strong> {selected.email}</p>
          <p><strong>Mensaje:</strong></p>
          <p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            {selected.message}
          </p>

          <div className="admin-actions">
            {!selected.reviewed && (
              <button className="button" type="button"
                onClick={() => review(selected.id)}>
                Marcar como revisado
              </button>
            )}

            <button className="button button-outline" type="button"
              onClick={() => setSelected(null)}>
              Cerrar
            </button>
          </div>
        </div>
      )}
    </section>
  )
}