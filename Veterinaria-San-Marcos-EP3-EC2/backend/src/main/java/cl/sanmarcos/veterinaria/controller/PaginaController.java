package cl.sanmarcos.veterinaria.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class PaginaController {
    @GetMapping({"/carrito", "/login", "/registro", "/registro-hora", "/horas", "/admin"})
    public String pagina() { return "forward:/index.html"; }
}
