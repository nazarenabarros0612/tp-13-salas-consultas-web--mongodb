# Trabajo práctico 13

## Descripción

Aplicación web desarrollada con Node.js, Express, EJS y MongoDB Atlas para administrar y consultar reservas de salas de estudio.

Este trabajo continúa el TP12 e incorpora búsqueda por fragmento del nombre del estudiante, filtro exacto por sala, ordenamiento y paginación. La página web y la API utilizan los mismos criterios y el mismo servicio de consulta.

Se conservan las operaciones anteriores de creación, consulta individual, edición completa, modificación parcial y eliminación de reservas.

## Tecnologías utilizadas

- Node.js
- Express
- EJS
- MongoDB Atlas
- Mongoose
- Morgan
- Prettier
- ESLint

## Instalación

Instalar las dependencias del proyecto:

```bash
npm ci
```

Crear un archivo `.env` a partir de `.env.example` y completar los datos de conexión de MongoDB Atlas.

## Variables de entorno

El archivo `.env.example` contiene los nombres de las variables necesarias:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb+srv://USUARIO:CLAVE@HOST/reservas_salas_u13?retryWrites=true&w=majority
```

Reemplazar `USUARIO`, `CLAVE` y `HOST` por los datos propios de MongoDB Atlas. La base de datos utilizada por este trabajo es `reservas_salas_u13` y la colección es `reservas`.

Conservar el host, las opciones de conexión y la configuración DNS que ya se utilizaban en el TP12. No eliminar ni modificar la base de datos del trabajo anterior.

El archivo `.env` contiene credenciales privadas y no debe subirse al repositorio. Se incluye `.env.example` con valores de referencia.

## Comprobación y ejecución

Comprobar el formato y la calidad del código:

```bash
npm run check
```

Comprobar la conexión con MongoDB Atlas:

```bash
node --env-file=.env scripts/comprobar-conexion.js
```

Iniciar la aplicación:

```bash
node --env-file=.env src/index.js
```

También se puede iniciar mediante:

```bash
npm start
```

La aplicación estará disponible en `http://localhost:3000`.

## Funcionalidades

La aplicación permite:

- Consultar las reservas desde la página web.
- Buscar reservas por una parte del nombre del estudiante.
- Filtrar por el nombre exacto de la sala.
- Combinar búsqueda y filtro de sala.
- Ordenar por estudiante o por cantidad de personas.
- Paginar los resultados y elegir el límite por página.
- Consultar las mismas coincidencias desde la web y desde la API.
- Consultar el detalle de una reserva.
- Crear nuevas reservas.
- Editar completamente una reserva desde la web y mediante PUT.
- Modificar parcialmente los campos permitidos mediante PATCH.
- Cambiar el estado desde el formulario web.
- Eliminar una reserva desde la web con confirmación previa o mediante DELETE.
- Consultar el estado del servicio y la cantidad de reservas.

## Búsqueda, filtro, ordenamiento y paginación

La búsqueda y el filtro se realizan en el servidor, mediante MongoDB. Los datos no se filtran en el navegador ni se recibe directamente desde la URL un objeto de consulta de MongoDB.

### Parámetros permitidos

| Parámetro | Descripción | Regla |
|---|---|---|
| `q` | Fragmento del nombre del estudiante | Se eliminan espacios externos, no distingue mayúsculas/minúsculas y admite hasta 60 caracteres. Vacío significa todos. |
| `sala` | Nombre de la sala | Coincidencia exacta después de quitar espacios externos. Máximo 80 caracteres. Vacío significa todas. |
| `orden` | Orden de los resultados | `estudiante` (predeterminado), `personas-asc` o `personas-desc`. |
| `pagina` | Página solicitada | Entero entre 1 y 1000. Predeterminado: 1. |
| `limite` | Cantidad de resultados por página | Entero entre 1 y 20. Predeterminado: 2. |

La búsqueda `q` encuentra un fragmento literal del nombre y no distingue mayúsculas de minúsculas. Los signos especiales, como `+`, `[` y `.*`, se interpretan como texto literal. La búsqueda no elimina ni normaliza tildes.

El filtro `sala` utiliza igualdad exacta. Cuando se combinan `q` y `sala`, una reserva debe cumplir ambas condiciones.

El orden predeterminado es alfabético por estudiante. `personas-asc` ordena de menor a mayor cantidad de personas y `personas-desc` de mayor a menor. En todos los casos se utiliza el identificador como desempate para mantener un orden estable.

La paginación se aplica después de construir el filtro y el orden. El total representa todas las coincidencias, no solamente los documentos de la página actual.

### Validaciones de los criterios

Se rechazan:

- Parámetros desconocidos.
- Parámetros repetidos.
- Valores que no sean texto único.
- Búsquedas de más de 60 caracteres.
- Salas de más de 80 caracteres.
- Órdenes diferentes de los tres valores permitidos.
- Páginas que no sean enteros entre 1 y 1000.
- Límites que no sean enteros entre 1 y 20.

Las consultas válidas sin coincidencias responden HTTP 200 con `datos` vacío. Una página válida que queda fuera de los resultados también responde HTTP 200, conserva el total y devuelve `datos` vacío.

## Consulta desde la web

La ruta `GET /reservas` muestra un formulario con los siguientes criterios:

- `q`: búsqueda por fragmento del nombre del estudiante.
- `sala`: filtro exacto por sala.
- `orden`: criterio de ordenamiento.
- `limite`: cantidad de resultados por página.

El formulario utiliza el método GET y no envía el número de página. Al realizar una nueva búsqueda o cambiar el orden o el límite, los resultados comienzan nuevamente en la página 1.

Los enlaces Anterior y Siguiente conservan los criterios `q`, `sala`, `orden` y `limite`. La opción Limpiar criterios vuelve al listado sin filtros.

Cuando no existen coincidencias, la página informa que no hay resultados. Si el total es mayor que cero pero la página solicitada no contiene registros, se informa que la página está fuera de los resultados y se ofrece volver a la primera página conservando los criterios.

## API de consulta

### Buscar, filtrar, ordenar y paginar reservas

```http
GET /api/reservas/consulta
```

Admite los parámetros `q`, `sala`, `orden`, `pagina` y `limite`.

Ejemplo:

```http
GET /api/reservas/consulta?q=ana&sala=Sala%20Norte&orden=personas-asc&pagina=1&limite=2
```

La respuesta exitosa tiene el siguiente formato:

```json
{
  "datos": [],
  "pagina": 1,
  "limite": 2,
  "total": 0,
  "paginas": 0
}
```

`datos` contiene las reservas de la página solicitada. `total` indica la cantidad total de coincidencias y `paginas` la cantidad de páginas disponibles.

Las consultas válidas responden HTTP 200. Los criterios inválidos responden HTTP 400 con un objeto JSON que contiene el mensaje de error.

## Rutas web

| Método | Ruta | Función |
|---|---|---|
| GET | `/` | Página de inicio. |
| GET | `/reservas` | Listado con búsqueda, filtro, ordenamiento y paginación. |
| GET | `/reservas/nueva` | Formulario de alta. |
| POST | `/reservas` | Crear una reserva. |
| GET | `/reservas/:id` | Consultar el detalle. |
| GET | `/reservas/:id/editar` | Mostrar formulario de edición completa. |
| POST | `/reservas/:id/editar` | Guardar la edición completa. |
| GET | `/reservas/:id/estado` | Mostrar formulario de cambio de estado. |
| POST | `/reservas/:id/estado` | Modificar únicamente el estado. |
| GET | `/reservas/:id/eliminar` | Mostrar confirmación de eliminación. |
| POST | `/reservas/:id/eliminar` | Confirmar y eliminar la reserva. |

## Rutas de la API

| Método | Ruta | Función |
|---|---|---|
| GET | `/api/reservas` | Listado anterior de reservas con sus parámetros heredados. |
| GET | `/api/reservas/consulta` | Nueva consulta con búsqueda, filtro, ordenamiento y paginación. |
| GET | `/api/reservas/:id` | Consultar una reserva por identificador. |
| POST | `/api/reservas` | Crear una reserva. |
| PUT | `/api/reservas/:id` | Reemplazar todos los datos de una reserva. |
| PATCH | `/api/reservas/:id` | Modificar parcialmente los campos permitidos. |
| DELETE | `/api/reservas/:id` | Eliminar una reserva. |

La ruta específica `/api/reservas/consulta` se declara antes de la ruta dinámica `/api/reservas/:id` para evitar que la palabra `consulta` sea interpretada como un identificador.

La ruta heredada `GET /api/reservas` conserva su contrato anterior. La nueva búsqueda paginada se encuentra en `GET /api/reservas/consulta`.

## Operaciones heredadas

### Crear una reserva

`POST /api/reservas` recibe un cuerpo JSON con estudiante, email, sala, fecha, turno y personas. La cantidad de personas debe ser un entero entre 1 y 6.

### Reemplazar una reserva

`PUT /api/reservas/:id` reemplaza los datos de una reserva existente.

### Modificar parcialmente una reserva

`PATCH /api/reservas/:id` permite modificar los campos admitidos por las validaciones existentes, conservando los campos que no se envían.

### Eliminar una reserva

`DELETE /api/reservas/:id` elimina la reserva indicada. Si la operación se realiza correctamente, responde HTTP 204 sin contenido.

## Estado del servicio

La ruta `GET /estado` devuelve el estado del servicio, la cantidad de reservas registradas y el identificador de la solicitud.

## Datos de práctica

Si la base de datos de la unidad está vacía, registrar mediante el formulario web las seis reservas ficticias indicadas en la consigna. No duplicar registros si ya existen y no vaciar la colección para forzar los resultados esperados.

| Estudiante | Email | Sala | Personas |
|---|---|---|---:|
| Ana Alba | ana.alba@example.com | Sala Norte | 1 |
| Ana Berta | ana.berta@example.com | Sala Norte | 2 |
| Ana Clara | ana.clara@example.com | Sala Norte | 3 |
| Ana Diana | ana.diana@example.com | Sala Sur | 4 |
| Bruno Ejemplo | bruno@example.com | Sala Norte | 2 |
| Carla (A+B) | carla@example.com | Sala Sur | 1 |

Las seis reservas utilizan la fecha ilustrativa `2026-11-18`, el turno `Mañana` y el estado inicial `pendiente`.

## Evidencias

Las pruebas de la búsqueda, el filtro, el ordenamiento, la paginación, las respuestas de la API y la continuidad de las operaciones CRUD se documentarán mediante capturas de pantalla y/o respuestas de Postman en la carpeta `evidencias`.

## Estructura del proyecto

```text
tp-13-salas-consultas-web-mongodb/
├── evidencias/
├── public/
│   └── css/
├── scripts/
├── src/
│   ├── config/
│   ├── controladores/
│   ├── middleware/
│   ├── modelos/
│   ├── rutas/
│   ├── servicios/
│   ├── app.js
│   └── index.js
├── views/
│   ├── layouts/
│   └── reservas/
├── .env.example
├── .gitignore
├── eslint.config.js
├── package.json
├── package-lock.json
└── README.md
```

## Entrega

El proyecto incluye los archivos fuente, vistas, recursos públicos, scripts, manifiesto, archivo de bloqueo de dependencias y documentación. No se deben incluir `.env`, credenciales privadas ni `node_modules`.