package cl.sanmarcos.veterinaria.controller;

import cl.sanmarcos.veterinaria.model.Producto;
import cl.sanmarcos.veterinaria.model.ProductoSolicitud;
import cl.sanmarcos.veterinaria.service.ProductoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/productos")
@Tag(name = "Productos", description = "CRUD de la tienda veterinaria")
public class ProductoController {
    private final ProductoService service;

    public ProductoController(ProductoService service) { this.service = service; }

    @GetMapping
    @Operation(summary = "Listar productos")
    public List<Producto> listar() { return service.listar(); }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar producto por ID")
    public Producto buscar(@PathVariable Long id) { return service.buscar(id); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Crear producto")
    public Producto crear(@Valid @RequestBody ProductoSolicitud datos) { return service.crear(datos); }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar producto")
    public Producto actualizar(@PathVariable Long id, @Valid @RequestBody ProductoSolicitud datos) {
        return service.actualizar(id, datos);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Eliminar producto")
    public void eliminar(@PathVariable Long id) { service.eliminar(id); }
}
