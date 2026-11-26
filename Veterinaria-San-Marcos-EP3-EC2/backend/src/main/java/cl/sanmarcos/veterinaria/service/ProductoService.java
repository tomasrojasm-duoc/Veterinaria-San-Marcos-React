package cl.sanmarcos.veterinaria.service;

import cl.sanmarcos.veterinaria.model.Producto;
import cl.sanmarcos.veterinaria.model.ProductoSolicitud;
import cl.sanmarcos.veterinaria.repository.ProductoRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
public class ProductoService {
    private final ProductoRepository repository;

    public ProductoService(ProductoRepository repository) {
        this.repository = repository;
    }

    public List<Producto> listar() {
        return repository.findAll(Sort.by("id"));
    }

    public Producto buscar(Long id) {
        return repository.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));
    }

    public Producto crear(ProductoSolicitud datos) {
        return repository.save(new Producto(datos.nombre().trim(), datos.precio(), datos.img()));
    }

    @Transactional
    public Producto actualizar(Long id, ProductoSolicitud datos) {
        Producto producto = buscar(id);
        producto.setNombre(datos.nombre().trim());
        producto.setPrecio(datos.precio());
        producto.setImg(datos.img());
        return repository.save(producto);
    }

    @Transactional
    public void eliminar(Long id) {
        repository.delete(buscar(id));
    }
}
