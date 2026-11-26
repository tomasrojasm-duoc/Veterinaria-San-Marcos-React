package cl.sanmarcos.veterinaria.repository;

import cl.sanmarcos.veterinaria.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductoRepository extends JpaRepository<Producto, Long> {}
