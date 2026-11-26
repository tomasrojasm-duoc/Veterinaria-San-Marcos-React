const URL = "/api/productos";

async function solicitar(ruta = "", opciones = {}) {
  let respuesta;
  try {
    respuesta = await fetch(URL + ruta, opciones);
  } catch {
    throw new Error("No se pudo conectar con el backend. Revisa la conexión.");
  }

  if (!respuesta.ok) {
    const datos = await respuesta.json().catch(() => ({}));
    throw new Error(datos.message || `Error del servidor (${respuesta.status}).`);
  }

  if (respuesta.status === 204) return;
  try {
    return await respuesta.json();
  } catch {
    throw new Error("El backend no devolvió datos JSON válidos.");
  }
}

export function listarProductos() {
  return solicitar();
}

export function crearProducto(producto) {
  return solicitar("", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(producto),
  });
}

export function actualizarProducto(id, producto) {
  return solicitar(`/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(producto),
  });
}

export function eliminarProducto(id) {
  return solicitar(`/${id}`, { method: "DELETE" });
}
