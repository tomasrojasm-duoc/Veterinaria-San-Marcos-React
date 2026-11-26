package cl.sanmarcos.veterinaria;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {"spring.datasource.url=jdbc:h2:mem:pruebas;DB_CLOSE_DELAY=-1", "spring.jpa.hibernate.ddl-auto=create-drop"})
@AutoConfigureMockMvc
class ProductoIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;

    @Test
    void crudCompleto() throws Exception {
        String producto = "{\"nombre\":\"Producto prueba\",\"precio\":5000,\"img\":\"/IMG/mordedor-real.png\"}";
        String respuesta = mvc.perform(post("/api/productos").contentType(MediaType.APPLICATION_JSON).content(producto))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.nombre").value("Producto prueba"))
            .andReturn().getResponse().getContentAsString();
        long id = mapper.readTree(respuesta).get("id").asLong();
        mvc.perform(get("/api/productos")).andExpect(status().isOk());
        mvc.perform(get("/api/productos/{id}", id)).andExpect(status().isOk()).andExpect(jsonPath("$.precio").value(5000));
        mvc.perform(put("/api/productos/{id}", id).contentType(MediaType.APPLICATION_JSON).content(producto.replace("5000", "6000")))
            .andExpect(status().isOk()).andExpect(jsonPath("$.precio").value(6000));
        mvc.perform(get("/api/productos/{id}", id)).andExpect(jsonPath("$.precio").value(6000));
        mvc.perform(delete("/api/productos/{id}", id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/productos/{id}", id)).andExpect(status().isNotFound());
    }

    @Test
    void rechazaPrecioInvalido() throws Exception {
        mvc.perform(post("/api/productos").contentType(MediaType.APPLICATION_JSON)
            .content("{\"nombre\":\"Prueba\",\"precio\":0,\"img\":\"/IMG/churu.png\"}"))
            .andExpect(status().isBadRequest()).andExpect(jsonPath("$.message").exists());
    }

    @Test
    void swaggerIncluyeCrud() throws Exception {
        mvc.perform(get("/v3/api-docs")).andExpect(status().isOk())
            .andExpect(jsonPath("$.paths['/api/productos'].post").exists())
            .andExpect(jsonPath("$.paths['/api/productos/{id}'].put").exists())
            .andExpect(jsonPath("$.paths['/api/productos/{id}'].delete").exists());
    }
}
