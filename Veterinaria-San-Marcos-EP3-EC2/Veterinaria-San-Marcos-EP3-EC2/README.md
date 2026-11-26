# Veterinaria San Marcos — EP3

Proyecto original React + Vite + Bootstrap con integración CRUD de productos mediante Spring Boot.

## Requisitos

- Node.js 22 LTS (con npm) o una versión compatible con Vite 5.
- JDK 21 y Maven 3.9 o superior. IntelliJ también permite ejecutar Maven desde su panel Maven.
- Una instancia EC2 Linux y acceso SSH para la prueba remota.

## 1. Probar en el computador

Descomprimir el ZIP y abrir la carpeta que contiene `package.json` en VS Code o IntelliJ.

Terminal 1, desde la carpeta raíz:

```powershell
cd backend
mvn test
mvn spring-boot:run
```

El backend escucha en `http://127.0.0.1:8080`. Mantener la terminal abierta.
Si Maven no está en PATH, abrir `backend/pom.xml` como proyecto Maven en IntelliJ y ejecutar `Lifecycle > test` y `Plugins > spring-boot > spring-boot:run` o ejecutar la clase `VeterinariaApplication` con el directorio de trabajo `backend`.

Terminal 2, desde la raíz del proyecto (no desde backend):

```powershell
npm ci
npm run dev
```

Abrir `http://localhost:5173/` (o la dirección que indique Vite). Entrar a Iniciar sesión con el administrador de demostración original `admin` / `admin123`. En el dashboard aparece el formulario CRUD. Crear, editar y eliminar un producto de prueba. Ir a Inicio para comprobar que el catálogo cambia. Las cuatro imágenes originales se seleccionan en el formulario; no se implementó carga de archivos.

Swagger: `http://127.0.0.1:8080/swagger-ui.html`.
API: `http://127.0.0.1:8080/api/productos`.

Para probar frontend: `npm run test:run`. Se conservan los tests existentes y se agregan seis para la API. El backend tiene tres pruebas de integración (`mvn test`): CRUD, validación y Swagger.

La base H2 es de archivo, no en memoria. Se crea en `backend/data/veterinaria.mv.db` si arrancas desde backend. La carga de los cuatro productos originales ocurre una sola vez. No borres esa base si deseas conservar cambios. Los tests usan otra base temporal.

## 2. AWS EC2

Sigue `GUIA_EC2.md`, que contiene comandos para Windows PowerShell y Amazon Linux 2023, compilación del JAR, transferencia, despliegue, túnel SSH, alternativa de demostración directa por IP y verificación de las operaciones.

## 3. Estructura y alcance

- `src/pages/Home.jsx`: ahora lee el catálogo por GET.
- `src/pages/Admin.jsx`: carga la lista real y conserva su dashboard.
- `src/components/ProductosAdmin.jsx`: formulario y botones de CRUD.
- `src/utils/productosApi.js`: llamadas fetch GET, POST, PUT, DELETE.
- `vite.config.js`: proxy para `/api`; `API_TARGET` se puede configurar en `.env` (ver `.env.example`). Con el túnel SSH se usa el valor por defecto. No hay IP escrita en el código.
- `src/data/productos.js`: arreglo original conservado como referencia, no se usa como fuente del catálogo.
- `backend/`: proyecto Maven Spring Boot (model, repository, service, controller, config), JPA, H2 y Swagger.
- `src/App.jsx`: restricción visual de la ruta admin usando la sesión local original.

Se mantienen rutas, CSS, imágenes, servicios, registro, agenda y carrito. Los productos del carrito ya guardados conservan su precio anterior, como en el código original; para la demostración de cambios use un carrito vacío. La sesión, usuarios y agenda siguen siendo locales. No se implementó JWT ni autenticación backend, pagos reales ni CRUD de usuarios/agenda; no es un despliegue público seguro. La API no exige credenciales, por eso escucha solo en loopback de forma predeterminada y se recomienda SSH. No uses datos reales ni expongas el puerto a todo Internet. El login de demostración no es una barrera de seguridad.

La rúbrica completa EP3 también exige JWT, sesiones seguras, restricciones de acceso, repositorios y documentación de entrega. El alcance aquí es el CRUD y la integración EC2 indicada por el estudiante, con Swagger y base persistente; no constituye cumplimiento total de la rúbrica.

## 4. Verificación de esta entrega

Se analizaron 24 archivos JavaScript/JSX sin errores de sintaxis y se ejecutaron 6 comprobaciones del cliente HTTP con respuestas simuladas, todas correctas. También se comprobó el XML de Maven y la existencia de las imágenes originales. Se prepararon las pruebas automatizadas para ejecutar en el equipo. La compilación completa de React y Spring, las pruebas Vitest/Maven y la conexión real a AWS deben verificarse en el computador del equipo: el entorno de preparación no dispone de Maven, acceso a los repositorios de dependencias ni instancia EC2. No se incluye JAR compilado, node_modules, credenciales ni una IP inventada.
