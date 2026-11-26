package cl.sanmarcos.veterinaria.config;

import cl.sanmarcos.veterinaria.model.Producto;
import cl.sanmarcos.veterinaria.repository.ProductoRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Component
public class DatosIniciales implements ApplicationRunner {
    private final ProductoRepository repository;
    private final JdbcTemplate jdbc;

    public DatosIniciales(ProductoRepository repository, JdbcTemplate jdbc) {
        this.repository = repository;
        this.jdbc = jdbc;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        jdbc.execute("CREATE TABLE IF NOT EXISTS carga_inicial (id INTEGER PRIMARY KEY)");
        Integer existe = jdbc.queryForObject("SELECT COUNT(*) FROM carga_inicial WHERE id = 1", Integer.class);
        if (existe == 0) {
            if (repository.count() == 0) {
                repository.saveAll(List.of(
                    new Producto("Alimento para Perros", 25000, "/IMG/comidaperro.png"),
                    new Producto("Churu", 14990, "/IMG/churu.png"),
                    new Producto("Juguete Mordedor para Perros", 8990, "/IMG/mordedor-real.png"),
                    new Producto("Cuerda Mordedora para Perros", 6990, "/IMG/cuerda-mordedora-real.png")
                ));
            }
            jdbc.update("INSERT INTO carga_inicial (id) VALUES (1)");
        }
    }
}
