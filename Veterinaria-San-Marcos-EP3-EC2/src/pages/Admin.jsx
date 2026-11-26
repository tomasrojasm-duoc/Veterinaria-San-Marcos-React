import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import { listarProductos } from "../utils/productosApi.js";
import ProductosAdmin from "../components/ProductosAdmin.jsx";
import { obtenerUsuarios } from "../utils/usuarios.js";

export default function Admin() {
  const navigate = useNavigate();
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const usuarios = obtenerUsuarios();

  async function cargarProductos() {
    setCargando(true);
    setError("");
    try {
      setProductos(await listarProductos());
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => { cargarProductos(); }, []);
  const agendas = JSON.parse(localStorage.getItem("agendas")) || [];

  const cerrarSesion = () => {
    localStorage.removeItem("usuarioActual");
    navigate("/login");
  };

  return (
    <>
      <Header />
      <div className="adminLayout">
        <aside className="adminLateral">
          <div className="adminMarca">San Marcos<br />Admin</div>
          <a className="activo" href="#dashboard">Dashboard</a>
          <a href="#productos-admin">Productos</a>
          <a href="#usuarios-admin">Usuarios</a>
          <Link to="/horas">Horas agendadas</Link>
          <Link to="/">Ir a la tienda</Link>
          <button type="button" className="adminSalir" onClick={cerrarSesion}>
            Cerrar sesión
          </button>
        </aside>

        <main className="adminContenido" id="dashboard">
          <h1 className="tituloAdmin">Dashboard</h1>
          <p className="mb-4">Resumen de la actividad de la veterinaria.</p>

          <div className="row row-cols-2 row-cols-xl-4 g-3 mb-4">
            <div className="col">
              <div className="kpiAdmin"><span>Productos</span><strong>{cargando || error ? "-" : productos.length}</strong></div>
            </div>
            <div className="col">
              <div className="kpiAdmin"><span>Usuarios</span><strong>{usuarios.length}</strong></div>
            </div>
            <div className="col">
              <div className="kpiAdmin kpiSuave"><span>Horas agendadas</span><strong>{agendas.length}</strong></div>
            </div>
          </div>

          <div className="row g-4">
            <section className="col-xl-6" id="usuarios-admin">
              <div className="color rounded shadow-sm p-4 h-100">
                <h2 className="h4 mb-4">Usuarios registrados</h2>
                <div className="table-responsive">
                  <table id="tablaUsuariosAdmin" className="table table-striped table-hover tabla-vet mb-0">
                    <thead>
                      <tr>
                        <th>Usuario</th>
                        <th>Rol</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usuarios.map((u) => (
                        <tr key={u.usuario}>
                          <td>{u.usuario}</td>
                          <td>{u.rol}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            <section className="col-xl-6" id="productos-admin">
              <ProductosAdmin productos={productos} setProductos={setProductos}
                cargando={cargando} errorCarga={error} recargar={cargarProductos} />
            </section>
          </div>
        </main>
      </div>
    </>
  );
}
