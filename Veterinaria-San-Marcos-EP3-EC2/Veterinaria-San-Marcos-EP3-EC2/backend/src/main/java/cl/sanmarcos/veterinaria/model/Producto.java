package cl.sanmarcos.veterinaria.model;

import jakarta.persistence.*;

@Entity
@Table(name = "productos")
public class Producto {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 120)
    private String nombre;
    @Column(nullable = false)
    private Integer precio;
    @Column(nullable = false, length = 200)
    private String img;

    public Producto() {}

    public Producto(String nombre, Integer precio, String img) {
        this.nombre = nombre;
        this.precio = precio;
        this.img = img;
    }

    public Long getId() { return id; }
    public String getNombre() { return nombre; }
    public Integer getPrecio() { return precio; }
    public String getImg() { return img; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public void setPrecio(Integer precio) { this.precio = precio; }
    public void setImg(String img) { this.img = img; }
}
