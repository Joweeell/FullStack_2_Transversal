export default function Admin() {
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2>Mil Sabores</h2>
        <nav>
          <a className="active" href="/admin">Inicio</a>
          <a href="/">Ver tienda</a>
          <a href="#productos">Productos</a>
          <a href="#usuarios">Usuarios</a>
        </nav>
      </aside>
      <main className="admin-main">
        <h1>Panel administrativo</h1>
        <section className="stats">
          <div className="stat"><span>Ventas del mes</span><strong>$1.284.000</strong></div>
          <div className="stat"><span>Pedidos</span><strong>48</strong></div>
          <div className="stat"><span>Productos activos</span><strong>8</strong></div>
        </section>
        <section className="card" id="productos">
          <h2>Productos</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Código</th><th>Producto</th><th>Categoría</th><th>Precio</th><th>Estado</th></tr></thead>
              <tbody>
                <tr><td>MS-001</td><td>Torta Mil Hojas</td><td>Tortas</td><td>$18.990</td><td>Activo</td></tr>
                <tr><td>MS-002</td><td>Pastel Chocolate</td><td>Tortas</td><td>$16.990</td><td>Activo</td></tr>
                <tr><td>MS-003</td><td>Cheesecake</td><td>Cheesecake</td><td>$14.590</td><td>Activo</td></tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  )
}
