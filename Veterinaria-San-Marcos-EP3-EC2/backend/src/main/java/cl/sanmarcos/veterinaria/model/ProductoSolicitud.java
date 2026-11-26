package cl.sanmarcos.veterinaria.model;

import jakarta.validation.constraints.*;

public record ProductoSolicitud(
    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 120, message = "El nombre admite hasta 120 caracteres") String nombre,
    @NotNull(message = "El precio es obligatorio")
    @Min(value = 1, message = "El precio debe ser mayor a cero")
    @Max(value = 100000000, message = "El precio supera el máximo permitido") Integer precio,
    @NotBlank(message = "La imagen es obligatoria")
    @Pattern(regexp = "/IMG/(comidaperro\\.png|churu\\.png|mordedor-real\\.png|cuerda-mordedora-real\\.png)", message = "Selecciona una imagen del catálogo") String img
) {}
