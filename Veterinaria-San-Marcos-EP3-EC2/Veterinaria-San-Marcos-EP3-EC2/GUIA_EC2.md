# EP3 — Conectar el CRUD con AWS EC2

## Qué se demostrará

React envía peticiones HTTP a Spring Boot en EC2; Spring utiliza JPA para leer y modificar la base H2 persistente en el servidor. La interfaz de administrador permite probar las cuatro operaciones. Se conserva la tienda de la EP2.

| Acción | Método | Endpoint | Respuesta esperada |
| --- | --- | --- | --- |
| Listar | GET | /api/productos | 200 |
| Consultar uno | GET | /api/productos/{id} | 200 |
| Crear | POST | /api/productos | 201 |
| Editar | PUT | /api/productos/{id} | 200 |
| Eliminar | DELETE | /api/productos/{id} | 204 |
| Datos inválidos | POST o PUT | /api/productos | 400 |
| ID inexistente | GET, PUT o DELETE | /api/productos/{id} | 404 |

## Paso 1. Compilar en Windows

Usar el terminal PowerShell de VS Code desde la raíz (la carpeta con package.json). Necesitas Node, JDK 21 y Maven instalados. Si solo tienes Maven en IntelliJ, ejecuta Lifecycle > clean y package en el proyecto backend en lugar del comando mvn.

```powershell
node -v
npm -v
java -version
mvn -v
npm ci
npm run test:run
npm run build
```

Copia el frontend compilado a Spring para poder ejecutar toda la web desde el mismo servidor, sin problemas de CORS ni necesidad de Node en EC2:

```powershell
New-Item -ItemType Directory -Force backend/src/main/resources/static
Copy-Item -Path dist/* -Destination backend/src/main/resources/static/ -Recurse -Force
cd backend
mvn clean package
cd ..
```

Comprueba que existe `backend/target/veterinaria-1.0.0.jar`. Si fallan los tests o el build, corrige el error antes de subir. Para probar solo el JAR localmente: `cd backend; java -jar target/veterinaria-1.0.0.jar`. Abre http://127.0.0.1:8080/ y Swagger. Detén el backend local con Ctrl+C antes de usar el túnel de EC2.

## Paso 2. Preparar AWS

En AWS Academy / AWS Console, iniciar el laboratorio si corresponde. Usar una instancia Amazon Linux 2023 existente o crear una si el curso lo permite. Se recomienda al menos 2 GB de RAM si el presupuesto/laboratorio lo permite. Usar un volumen EBS y conservarlo mientras se necesiten los datos. Apuntar la IP pública, el usuario `ec2-user` y la ubicación de la llave `.pem` correspondiente. No subir la llave a GitHub ni compartirla.

En Security Groups → Inbound rules, permitir TCP 22 (SSH) solo desde My IP (la IP de tu computador). Para el modo recomendado no abrir el puerto 8080. La instancia necesita acceso a Internet para instalar Java. AWS Academy puede limitar recursos, IAM o acceso SSH; no cambiar restricciones del laboratorio.

## Paso 3. Subir y ejecutar el JAR

En PowerShell, desde la raíz, reemplaza `RUTA_A_TU_LLAVE.pem` y `IP_PUBLICA_EC2` por tus datos reales (no copiar los marcadores literalmente).

```powershell
scp -i "RUTA_A_TU_LLAVE.pem" backend/target/veterinaria-1.0.0.jar ec2-user@IP_PUBLICA_EC2:~/veterinaria.jar
ssh -i "RUTA_A_TU_LLAVE.pem" ec2-user@IP_PUBLICA_EC2
```

Ahora estás dentro de EC2. Ejecuta estos comandos Linux:

```bash
sudo dnf install -y java-21-amazon-corretto-headless
java -version
mkdir -p ~/veterinaria/data
mv ~/veterinaria.jar ~/veterinaria/veterinaria.jar
cd ~/veterinaria
nohup java -jar veterinaria.jar > app.log 2>&1 &
```

Consulta el log hasta ver el mensaje de Spring `Started VeterinariaApplication`. Si hay un fallo, revisa el log:

```bash
tail -n 40 app.log
curl -i http://127.0.0.1:8080/api/productos
```

La respuesta esperada es HTTP 200 y un JSON con los productos. La base queda en `~/veterinaria/data/veterinaria.mv.db`. No eliminar ese directorio. La instancia y su disco deben mantenerse disponibles; si el laboratorio elimina la instancia o el volumen se pueden perder los datos. Para reiniciar, identifica primero el proceso `ps -ef | grep '[v]eterinaria.jar'`, detén solo su PID con `kill PID` y vuelve a arrancar desde `~/veterinaria`. No ejecutar dos copias simultáneamente.

## Paso 4. Abrir la página de EC2 desde el computador (recomendado)

Abre una NUEVA terminal PowerShell en tu computador (no dentro de EC2). Usa el mismo archivo PEM y la misma IP real:

```powershell
ssh -i "RUTA_A_TU_LLAVE.pem" -N -L 8080:127.0.0.1:8080 ec2-user@IP_PUBLICA_EC2
```

Mantén esta terminal abierta. El comando crea un túnel cifrado hacia el servidor remoto. Abre Chrome en:

- `http://127.0.0.1:8080/` — página completa desplegada en EC2.
- `http://127.0.0.1:8080/swagger-ui.html` — Swagger de EC2.
- `http://127.0.0.1:8080/api/productos` — JSON de EC2.

Aunque la dirección del navegador dice 127.0.0.1, la petición cruza el túnel y la API y base de datos se ejecutan en EC2. Para mostrarlo a la profesora, enseña la terminal SSH, `hostname` en el servidor y el resultado de `curl` ejecutado allí. No tener otro backend local usando 8080. Si ese puerto está ocupado, usa `-L 8081:127.0.0.1:8080` y abre el puerto 8081 en Chrome.

Alternativa: si deseas mantener React corriendo localmente durante la evaluación, con el túnel 8080 abierto ejecuta `npm run dev` desde la raíz. El proxy Vite dirige `/api` al túnel. Para túnel 8081, copia `.env.example` a `.env`, cambia `API_TARGET=http://127.0.0.1:8081` y reinicia Vite.

## Paso 5. Si la profesora exige ver la IP pública en Chrome

El modo anterior es el recomendado. Solo para una demostración controlada con productos ficticios y si la docente exige acceso directo por IP, reinicia el backend remoto con `BIND_ADDRESS=0.0.0.0` y abre temporalmente TCP 8080 en Security Groups exclusivamente para la IP pública de tu equipo (y la de la docente si hace falta). Nunca uses 0.0.0.0/0 como origen de la regla. El servidor no implementa JWT y el tráfico HTTP directo no está cifrado. No utilizar cuentas ni datos personales reales.

En EC2, después de detener el proceso anterior:

```bash
cd ~/veterinaria
BIND_ADDRESS=0.0.0.0 nohup java -jar veterinaria.jar > app.log 2>&1 &
```

Chrome: `http://IP_PUBLICA_EC2:8080/`, Swagger: `http://IP_PUBLICA_EC2:8080/swagger-ui.html`. Al terminar, elimina la regla 8080 y vuelve a usar el bind por defecto. No hace falta habilitar CORS porque la web y la API tienen el mismo origen. Si la docente exige un enlace público sin restricción, primero se necesita implementar autenticación real y HTTPS; este proyecto no está preparado para ese escenario.

## Paso 6. Demostración de la evaluación

1. Abre la página que está en EC2. Entra a iniciar sesión con `admin` / `admin123` (sesión local de demostración original).
2. Dashboard → Productos. Crear `Pelota de prueba`, precio 4990, elegir una imagen original.
3. En Chrome F12 → Network (Red) → Fetch/XHR, verificar POST 201.
4. Ir a Inicio y comprobar que aparece el producto. GET 200.
5. Volver al administrador y cambiar su precio a 5990. PUT 200. Comprobar en la tienda.
6. Recargar, o reiniciar el backend remoto si se quiere mostrar persistencia. El producto debe conservar el cambio.
7. Eliminar ese producto de prueba. DELETE 204. Ir a Inicio, verificar que desapareció.
8. Abrir Swagger y mostrar los cinco endpoints. Verificar GET. Puedes probar POST con un producto de ejemplo y eliminarlo después.
9. Mostrar `curl http://127.0.0.1:8080/api/productos` en EC2. Esto es evidencia de que los datos provienen del servidor y no del arreglo estático de React.

JSON para probar POST en Swagger:

```json
{"nombre":"Pelota de prueba","precio":4990,"img":"/IMG/mordedor-real.png"}
```

Usa la ID que devuelve el POST para PUT, GET por ID o DELETE. No uses IDs inventadas de productos existentes.

## Qué explicar en la interrogación

- Frontend: React usa `fetch` en `productosApi.js`. El panel actualiza sus datos solo cuando recibe una respuesta exitosa del backend.
- Backend: `ProductoController` recibe las peticiones, `ProductoService` aplica la lógica, `ProductoRepository` utiliza JPA y `Producto` representa la tabla.
- Base de datos: H2 guarda los registros en un archivo del servidor EC2; no en localStorage del navegador.
- AWS EC2: es la máquina virtual donde ejecutamos el JAR. React puede servirse desde Spring para que todo use la misma URL.
- Swagger: permite ver y probar la documentación de los endpoints.
- Seguridad: la restricción del panel admin es local y no reemplaza JWT. Para este alcance de evaluación mantenemos la API en una red/túnel restringido.

## Referencias

- Rúbrica EP3 DSY1104, páginas 2–4: base de datos, API REST con Spring Boot, Swagger e integración.
- AWS SSH: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/connect-linux-inst-ssh.html
- AWS grupos de seguridad: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/security-group-rules-reference.html
- Amazon Corretto 21: https://docs.aws.amazon.com/corretto/latest/corretto-21-ug/amazon-linux-install.html
- Springdoc: https://springdoc.org/v2/

Esta guía describe la ejecución esperada. No contiene capturas ni resultados simulados como si fueran pruebas realizadas. La IP y llave no fueron entregadas, así que el despliegue real queda pendiente.
