import LocationFields from '../../components/LocationFields.jsx'
import { useEffect, useState } from 'react'
import { Link, Routes, Route, useNavigate, useParams } from 'react-router-dom'
import { api } from '../../services/api.js'

const roles = {
  CUSTOMER: 'Cliente',
  SELLER: 'Vendedor',
  ADMIN: 'Administrador'
}

const emptyUser = {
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
  role: 'CUSTOMER',
  enabled: true
}

function UserList({ currentUser }) {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    try {
      setUsers(await api.admin.users())
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const changeStatus = async account => {
    if (!window.confirm(
      `${account.enabled ? 'Desactivar' : 'Reactivar'} a ${account.name}?`
    )) return

    setError('')
    setNotice('')

    try {
      if (account.enabled) {
        await api.admin.disableUser(account.id)
      } else {
        await api.admin.updateUser(account.id, {
          role: account.role,
          enabled: true
        })
      }

      setNotice('Estado actualizado correctamente.')
      await load()
    } catch (e) {
      setError(e.message)
    }
  }

  const filtered = users.filter(account =>
    [account.name, account.lastname, account.run, account.email]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <section className="card admin-section">
      <div className="section-header">
        <h2>Gestion de usuarios</h2>
        <Link className="button" to="/admin/usuarios/nuevo">
          + Crear usuario
        </Link>
      </div>

      {error && <div className="alert show error">{error}</div>}
      {notice && <div className="alert show">{notice}</div>}

      <input
        className="form-control mb-3"
        type="search"
        placeholder="Buscar por nombre, RUN o correo"
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      {loading ? <p>Cargando usuarios...</p> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>RUN</th>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(account => (
                <tr key={account.id}>
                  <td>{account.run || 'Pendiente'}</td>
                  <td>{account.name} {account.lastname}</td>
                  <td>{account.email}</td>
                  <td>{roles[account.role]}</td>
                  <td>
                    <span className={
                      account.enabled
                        ? 'badge text-bg-success'
                        : 'badge text-bg-secondary'
                    }>
                      {account.enabled ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <div className="admin-actions">
                      <Link to={`/admin/usuarios/detalle/${account.id}`}>
                        Ver
                      </Link>
                      <Link to={`/admin/usuarios/editar/${account.id}`}>
                        Editar
                      </Link>
                      {account.id !== currentUser.id && (
                        <button onClick={() => changeStatus(account)}>
                          {account.enabled ? 'Desactivar' : 'Reactivar'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!filtered.length && <p>No se encontraron usuarios.</p>}
        </div>
      )}
    </section>
  )
}

function UserForm({ currentUser }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const editing = Boolean(id)
  const [form, setForm] = useState(emptyUser)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(editing)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id) return

    api.admin.user(id)
      .then(data => setForm({
        ...emptyUser,
        ...Object.fromEntries(
          Object.entries(data).map(([key, value]) => [key, value ?? ''])
        ),
        password: ''
      }))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [id])

  const change = e => {
    const { name, value, checked, type } = e.target

    setForm(previous => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const save = async e => {
    e.preventDefault()
    setError('')
    setSaving(true)

    try {
      const payload = {
        ...form,
        run: form.run.toUpperCase(),
        birthdate: form.birthdate || null
      }

      delete payload.id

      if (editing) {
        await api.admin.updateUserProfile(id, payload)
      } else {
        await api.admin.createUser(payload)
      }

      navigate('/admin/usuarios')
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p>Cargando usuario...</p>

  const ownAccount = editing && Number(id) === currentUser.id

  return (
    <section className="card admin-section">
      <div className="section-header">
        <h2>{editing ? 'Editar usuario' : 'Crear usuario'}</h2>
        <Link to="/admin/usuarios">Volver</Link>
      </div>

      {error && <div className="alert show error">{error}</div>}

      <form className="admin-form" onSubmit={save}>
        <label>
          RUN sin puntos ni guion
          <input name="run" required minLength={7} maxLength={9}
            pattern="[0-9]{6,8}[0-9kK]"
            value={form.run} onChange={change}
            placeholder="123456785" />
        </label>

        <label>
          Nombre
          <input name="name" required maxLength={50}
            value={form.name} onChange={change} />
        </label>

        <label>
          Apellidos
          <input name="lastname" required maxLength={100}
            value={form.lastname} onChange={change} />
        </label>

        <label>
          Correo electronico
          <input name="email" type="email" required maxLength={100}
            pattern="[^@]+@(duoc[.]cl|profesor[.]duoc[.]cl|gmail[.]com)"
            value={form.email} onChange={change} />
        </label>

        <label>
          Telefono
          <input name="phone" type="tel" required maxLength={30}
            value={form.phone} onChange={change}
            placeholder="+56912345678" />
        </label>

        <label>
          Fecha de nacimiento (opcional)
          <input name="birthdate" type="date"
            value={form.birthdate} onChange={change} />
        </label>

        <LocationFields
          region={form.region}
          comuna={form.comuna}
          onChange={(region, comuna) =>
            setForm(previous => ({ ...previous, region, comuna }))
          }
        />

        <label className="admin-form-wide">
          Direccion
          <input name="address" required maxLength={300}
            value={form.address} onChange={change} />
        </label>

        <label>
          {editing ? 'Nueva contrasena (opcional)' : 'Contrasena'}
          <input name="password" type="password"
            required={!editing} minLength={4} maxLength={10}
            autoComplete="new-password"
            value={form.password} onChange={change} />
        </label>

        <label>
          Rol
          <select name="role" value={form.role}
            disabled={ownAccount} onChange={change}>
            {Object.entries(roles).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>

        <label className="admin-checkbox">
          <input name="enabled" type="checkbox"
            checked={form.enabled} disabled={ownAccount}
            onChange={change} />
          Cuenta activa
        </label>

        <div className="admin-form-actions">
          <button className="button" disabled={saving}>
            {saving ? 'Guardando...' : 'Guardar usuario'}
          </button>
          <Link className="button button-outline" to="/admin/usuarios">
            Cancelar
          </Link>
        </div>
      </form>
    </section>
  )
}

function UserDetail() {
  const { id } = useParams()
  const [account, setAccount] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.admin.user(id)
      .then(setAccount)
      .catch(e => setError(e.message))
  }, [id])

  if (error) return <p className="alert show error">{error}</p>
  if (!account) return <p>Cargando usuario...</p>

  const fields = {
    RUN: account.run,
    Nombre: `${account.name} ${account.lastname}`,
    Correo: account.email,
    Telefono: account.phone,
    Nacimiento: account.birthdate,
    Region: account.region,
    Comuna: account.comuna,
    Direccion: account.address,
    Rol: roles[account.role],
    Estado: account.enabled ? 'Activo' : 'Inactivo'
  }

  return (
    <section className="card admin-section">
      <h2>Detalle del usuario</h2>

      <dl className="row">
        {Object.entries(fields).map(([label, value]) => (
          <div className="col-md-6 mb-3" key={label}>
            <dt>{label}</dt>
            <dd>{value || 'Sin registrar'}</dd>
          </div>
        ))}
      </dl>

      <div className="admin-actions">
        <Link className="button" to={`/admin/usuarios/editar/${id}`}>
          Editar usuario
        </Link>
        <Link className="button button-outline" to="/admin/usuarios">
          Volver
        </Link>
      </div>
    </section>
  )
}

export default function Users({ currentUser }) {
  return (
    <Routes>
      <Route index element={<UserList currentUser={currentUser} />} />
      <Route path="nuevo" element={<UserForm currentUser={currentUser} />} />
      <Route path="editar/:id" element={<UserForm currentUser={currentUser} />} />
      <Route path="detalle/:id" element={<UserDetail />} />
    </Routes>
  )
}