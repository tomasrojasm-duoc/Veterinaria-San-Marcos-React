import { listarProductos, crearProducto, actualizarProducto, eliminarProducto } from "./productosApi.js";

const producto = { nombre: "Mordedor", precio: 5000, img: "/IMG/mordedor-real.png" };

beforeEach(() => vi.stubGlobal("fetch", vi.fn()));
afterEach(() => vi.unstubAllGlobals());

it("obtiene los productos del backend", async () => {
  fetch.mockResolvedValue({ ok: true, status: 200, json: async () => [{ id: 1, ...producto }] });
  expect(await listarProductos()).toEqual([{ id: 1, ...producto }]);
  expect(fetch).toHaveBeenCalledWith("/api/productos", {});
});

it("crea un producto usando POST", async () => {
  fetch.mockResolvedValue({ ok: true, status: 201, json: async () => ({ id: 5, ...producto }) });
  expect(await crearProducto(producto)).toEqual({ id: 5, ...producto });
  expect(fetch).toHaveBeenCalledWith("/api/productos", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(producto),
  });
});

it("actualiza un producto usando PUT", async () => {
  fetch.mockResolvedValue({ ok: true, status: 200, json: async () => ({ id: 5, ...producto }) });
  await actualizarProducto(5, producto);
  expect(fetch).toHaveBeenCalledWith("/api/productos/5", {
    method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(producto),
  });
});

it("elimina con DELETE y acepta respuesta sin contenido", async () => {
  fetch.mockResolvedValue({ ok: true, status: 204 });
  expect(await eliminarProducto(5)).toBeUndefined();
  expect(fetch).toHaveBeenCalledWith("/api/productos/5", { method: "DELETE" });
});

it("informa el error del servidor", async () => {
  fetch.mockResolvedValue({ ok: false, status: 400, json: async () => ({ message: "Precio inválido" }) });
  await expect(crearProducto(producto)).rejects.toThrow("Precio inválido");
});

it("informa si no hay conexión", async () => {
  fetch.mockRejectedValue(new Error("offline"));
  await expect(listarProductos()).rejects.toThrow("No se pudo conectar");
});
