import { useState } from "react";
import { crearProducto, actualizarProducto, eliminarProducto } from "../utils/productosApi.js";

const imagenes = [
  ["/IMG/comidaperro.png", "Alimento para perros"],
  ["/IMG/churu.png", "Churu"],
  ["/IMG/mordedor-real.png", "Mordedor"],
  ["/IMG/cuerda-mordedora-real.png", "Cuerda"],
];
const inicial = { nombre: "", precio: "", img: imagenes[0][0] };

export default function ProductosAdmin({ productos, setProductos, cargando, errorCarga, recargar }) {
  const [formulario, setFormulario] = useState(inicial);
  const [idEdicion, setIdEdicion] = useState(null);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);

  function cambiar(e) {
    setFormulario({ ...formulario, [e.target.name]: e.target.value });
  }

  function limpiar() {
    setFormulario(inicial);
    setIdEdicion(null);
  }

  function editar(producto) {
    setFormulario({ nombre: producto.nombre, precio: String(producto.precio), img: producto.img });
    setIdEdicion(producto.id);
    setMensaje("");
    setError("");
  }

  async function guardar(e) {
    e.preventDefault();
    setError("");
    setMensaje("");
    const nombre = formulario.nombre.trim();
    const precio = Number(formulario.precio);
    if (!nombre || nombre.length > 120) {
      setError("Ingresa un nombre de hasta 120 caracteres.");
      return;
    }
    if (!Number.isInteger(precio) || precio < 1 || precio > 100000000) {
      setError("Ingresa un precio entero entre 1 y 100000000 pesos.");
      return;
    }
    setOcupado(true);
    try {
      const datos = { nombre, precio, img: formulario.img };
      if (idEdicion === null) {
        const nuevo = await crearProducto(datos);
        setProductos((lista) => [...lista, nuevo]);
        setMensaje("Producto creado correctamente.");
      } else {
        const actualizado = await actualizarProducto(idEdicion, datos);
        setProductos((lista) => lista.map((p) => p.id === idEdicion ? actualizado : p));
        setMensaje("Producto actualizado correctamente.");
      }
      limpiar();
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  }

  async function quitar(producto) {
    if (!window.confirm(`¿Eliminar ${producto.nombre}?`)) return;
    setError("");
    setMensaje("");
    setOcupado(true);
    try {
      await eliminarProducto(producto.id);
      setProductos((lista) => lista.filter((p) => p.id !== producto.id));
      if (idEdicion === producto.id) limpiar();
      setMensaje("Producto eliminado correctamente.");
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  }

  const bloqueado = ocupado || cargando || Boolean(errorCarga);

  return (
    <div className="color rounded shadow-sm p-4 h-100">
      <h2 className="h4 mb-3">Productos creados</h2>
      <button type="button" className="btn btn-outline-primary btn-sm mb-3" onClick={recargar} disabled={ocupado || cargando}>Actualizar lista</button>
      {cargando && <p role="status">Cargando productos...</p>}
      {errorCarga && <div className="alert alert-danger" role="alert">{errorCarga}</div>}
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {mensaje && <div className="alert alert-success" role="status">{mensaje}</div>}
      <form className="mb-4" onSubmit={guardar} noValidate>
        <h3 className="h6">{idEdicion === null ? "Agregar producto" : "Editar producto"}</h3>
        <fieldset disabled={bloqueado}>
          <label className="form-label" htmlFor="producto-nombre">Nombre</label>
          <input className="form-control mb-2" id="producto-nombre" name="nombre" value={formulario.nombre} onChange={cambiar} maxLength={120} required />
          <label className="form-label" htmlFor="producto-precio">Precio ($)</label>
          <input className="form-control mb-2" id="producto-precio" name="precio" type="number" min="1" max="100000000" step="1" value={formulario.precio} onChange={cambiar} required />
          <label className="form-label" htmlFor="producto-img">Imagen</label>
          <select className="form-select mb-3" id="producto-img" name="img" value={formulario.img} onChange={cambiar}>
            {imagenes.map(([ruta, nombre]) => <option key={ruta} value={ruta}>{nombre}</option>)}
          </select>
          <button className="btn btn-primary me-2" type="submit">{idEdicion === null ? "Agregar" : "Guardar cambios"}</button>
          {idEdicion !== null && <button className="btn btn-outline-secondary" type="button" onClick={limpiar}>Cancelar</button>}
        </fieldset>
      </form>
      <div className="table-responsive">
        <table id="tablaProductosAdmin" className="table table-striped table-hover tabla-vet mb-0">
          <thead><tr><th>Nombre</th><th>Precio</th><th>Acciones</th></tr></thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id}>
                <td>{p.nombre}</td>
                <td>${p.precio.toLocaleString("es-CL")}</td>
                <td>
                  <button type="button" className="btn btn-outline-primary btn-sm me-1 mb-1" onClick={() => editar(p)} disabled={bloqueado}>Editar</button>
                  <button type="button" className="btn btn-outline-danger btn-sm mb-1" onClick={() => quitar(p)} disabled={bloqueado}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!cargando && !errorCarga && productos.length === 0 && <p className="mt-3">No hay productos registrados.</p>}
      </div>
    </div>
  );
}
