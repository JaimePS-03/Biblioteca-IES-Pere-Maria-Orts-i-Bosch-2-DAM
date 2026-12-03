# Sistema de Gestión de Préstamos – Biblioteca IES Pere Maria Orts i Bosch

Proyecto Intermodular · 2º DAM · Curso 2026/2027

Sistema multiplataforma para digitalizar la gestión de la biblioteca del **IES Pere Maria Orts i Bosch**, que hoy registra los préstamos en papel. Incluye una **base de datos MongoDB Atlas**, una **API REST**, una **aplicación de escritorio** para el personal y una **aplicación Android** para los socios.

## Equipo

| Integrante | Bloque | Partes comunes | GitHub |
|---|---|---|---|
| ? | Usuarios y socios (`usuario`) | Autenticación y autorización, navegación y estilos | @usuario |
| ? | Catálogo (`libro`) | Categorías, reseñas | @usuario |
| ? | Préstamos (`prestamo`) | Estructura base de la API, datos de prueba (seed) | @usuario |

## Estado del proyecto

- [x] Fase 1 – Arranque (contrato de la API, E-R inicial, estructura del repositorio)
- [ ] Entrega 1 – Base de datos
- [ ] Entrega 2 – API y PSP
- [ ] Entrega 3 – Escritorio
- [ ] Entrega 4 – Android
- [ ] Entrega 5 – Despliegue
- [ ] Memoria, exposición y defensa

## Arquitectura

Las aplicaciones cliente nunca acceden a la base de datos. Toda la comunicación pasa por la API mediante HTTPS y con un token JWT en la cabecera `Authorization`.

```text
[ Android (Kotlin) ]      [ Escritorio (C# WPF) ]
         \                       /
          └──── HTTPS + JWT ────┘
                    │
          [ API REST Node.js + Express ]  ← contenedor Docker
                    │
             [ MongoDB Atlas ]
```

### Principio multiplataforma

Cada operación de negocio tiene **un único endpoint**, lo use la aplicación que lo use. Las diferencias entre Android y escritorio se resuelven con el **rol del token**. Por ejemplo, `GET /prestamos` devuelve al socio solo sus préstamos y al bibliotecario todos. Las reglas de negocio se validan siempre en la API.

## Tecnologías

| Área | Tecnología |
|---|---|
| Base de datos | MongoDB Atlas, `$jsonSchema`, índices únicos, MongoDB Compass |
| API | Node.js (LTS) + Express, JWT, bcrypt, HTTPS, Mongoose, Postman |
| Escritorio | C# (.NET 8), WPF, MVVM, HttpClient, CommunityToolkit.Mvvm |
| Android | Kotlin, Jetpack Compose, MVVM, Retrofit, corrutinas, DataStore |
| Despliegue | Docker y docker-compose, variables de entorno |

## Roles

| Rol | Aplicación | Permisos |
|---|---|---|
| Administrador | Escritorio | Control total: bibliotecarios, categorías y operaciones críticas (borrados y bajas). |
| Bibliotecario | Escritorio | Gestión diaria de socios, catálogo, ejemplares, préstamos, devoluciones y renovaciones. No puede borrar ni dar de baja. |
| Socio | Android | Registro, catálogo, solicitar y renovar préstamos, historial, reseñas y perfil. |

## Reglas de negocio

Valores ajustados por el grupo (la guía propone 3 préstamos y 15 días). Se validan en la API.

| Regla | Valor |
|---|---|
| Préstamos activos máximos por socio | **5** |
| Duración del préstamo | **20 días** desde la fecha de préstamo |
| Renovación | **Una sola vez**, **+15 días**, solo si no está vencido |
| Sanción por retraso | 1 día sin poder pedir préstamos por cada día de retraso (`sancionado_hasta`) |
| Mismo libro | Un socio no puede tener dos ejemplares del mismo libro a la vez |
| Reseñas | Solo de libros prestados y devueltos, y una única vez por libro |
| Categorías | No se puede borrar una categoría con libros asociados |

### Ciclo de vida de un préstamo

| Estado | Cuándo se produce | Quién lo provoca |
|---|---|---|
| `solicitado` | El socio lo pide desde Android y el ejemplar queda reservado | Socio |
| `activo` | Se recoge el libro o el bibliotecario lo registra directamente | Bibliotecario |
| `cancelado` | Se anula una solicitud antes de recogerla y el ejemplar vuelve a estar disponible | Socio o bibliotecario |
| `retrasado` | Un préstamo activo supera la fecha de devolución prevista | Sistema (al consultar) |
| `devuelto` | Se registra la devolución y, si hay retraso, se aplica la sanción | Bibliotecario |

## Modelo de datos

Los nombres de colecciones, campos y endpoints van en español y en minúsculas.

| Colección | Responsable | Campos principales |
|---|---|---|
| `usuario` | Jaime | nombre, apellidos, email, password (bcrypt), dni, fecha_nacimiento, telefono, ciudad, sexo, rol, num_socio, imagen_perfil, fecha_alta, activo, sancionado_hasta |
| `libro` | Bogdan | isbn, titulo, autores[], editorial, anio_publicacion, id_categoria, idioma, num_paginas, sinopsis, portada, novedad, valoracion_media, ejemplares[{codigo, estado, ubicacion}] |
| `prestamo` | Roberto | id_usuario, id_libro, codigo_ejemplar, id_bibliotecario, fecha_solicitud, fecha_prestamo, fecha_devolucion_prevista, fecha_devolucion_real, renovaciones, estado |
| `categoria` | Bogdan | nombre, descripcion, icono |
| `resena` | Bogdan | id_usuario, id_libro, puntuacion (1–5), comentario, fecha, visible |

- **Índices únicos:** `usuario.email`, `usuario.dni`, `usuario.num_socio`, `libro.isbn` y `libro.ejemplares.codigo`.
- **Embeber:** los ejemplares van dentro de `libro`, porque solo existen dentro de él y se consultan siempre juntos.
- **Referenciar:** el socio y el libro se referencian desde `prestamo`, porque tienen vida propia.

Diagrama E-R: [`docs/diagrama_er.png`](docs/diagrama_er.png)

## Contrato de la API

Convenciones:

- **Autenticación:** token JWT en `Authorization: Bearer <token>`.
- **Formato de error único:** código HTTP adecuado y cuerpo `{ "mensaje": "..." }`.
- **Comprobación de estado:** `GET /salud`.

### Autenticación y usuarios

| Método y ruta | Descripción | Rol |
|---|---|---|
| `POST /auth/login` | Inicio de sesión; devuelve JWT con id y rol | Público |
| `POST /auth/logout` | Cierre de sesión | Autenticado |
| `POST /usuarios` | Crear usuario (autorregistro de socio, o alta por personal) | Público (solo socio), admin, bibliotecario |
| `GET /usuarios` | Listado con filtros (nombre, DNI, nº de socio, rol, activo) | Admin, bibliotecario |
| `GET /usuarios/:id` | Consultar un usuario | Socio (propio), admin, bibliotecario |
| `PATCH /usuarios/:id` | Modificar un usuario | Socio (propio), admin, bibliotecario |
| `DELETE /usuarios/:id` | Borrar o dar de baja | Admin |

### Catálogo

| Método y ruta | Descripción | Rol |
|---|---|---|
| `GET /libros` | Listado con filtros (texto, categoría, idioma, años, disponibles, novedades) | Autenticado |
| `GET /libros/:id` | Ficha con disponibilidad | Autenticado |
| `POST /libros` | Crear libro con ejemplares iniciales | Admin, bibliotecario |
| `PATCH /libros/:id` | Modificar libro | Admin, bibliotecario |
| `DELETE /libros/:id` | Borrar libro (sin préstamos activos) | Admin |
| `POST /libros/:id/ejemplares` | Añadir ejemplar | Admin, bibliotecario |
| `PATCH /libros/:id/ejemplares/:codigo` | Cambiar ubicación o marcar deteriorado | Admin, bibliotecario |
| `DELETE /libros/:id/ejemplares/:codigo` | Dar de baja un ejemplar | Admin |
| `GET/POST /categorias`, `PATCH/DELETE /categorias/:id` | CRUD de categorías (el borrado se bloquea si hay libros) | Lectura: autenticado. Escritura: admin |
| `GET /resenas` | Consultar reseñas | Autenticado |
| `POST /resenas` | Crear reseña (libro devuelto, una por libro) | Socio |
| `PATCH /resenas/:id` | Ocultar reseña | Admin, bibliotecario |

### Préstamos

| Método y ruta | Descripción | Rol |
|---|---|---|
| `POST /prestamos` | Solicitar (`solicitado`) o registrar directamente (`activo`) | Socio, bibliotecario |
| `GET /prestamos` | Listado con filtros; el socio solo ve los suyos | Socio (propios), admin, bibliotecario |
| `PATCH /prestamos/:id/entregar` | Pasa de `solicitado` a `activo` | Admin, bibliotecario |
| `PATCH /prestamos/:id/renovar` | Renueva +15 días (una sola vez, no vencido) | Socio (propio), bibliotecario |
| `PATCH /prestamos/:id/devolver` | Registra la devolución y aplica la sanción si hay retraso | Admin, bibliotecario |
| `PATCH /prestamos/:id/cancelar` | Cancela una solicitud | Socio (propio), bibliotecario |
| `DELETE /prestamos/:id` | Borra un préstamo | Admin |

> Los campos exactos del cuerpo y de la respuesta de cada endpoint se completarán durante la fase de API.

## Estructura del repositorio

```text
/
├── api/          # Node.js + Express (rutas, controladores, modelos, middleware)
├── escritorio/   # C# .NET 8 WPF (MVVM)
├── android/      # Kotlin + Jetpack Compose (MVVM)
├── bd/           # Scripts, $jsonSchema, índices y seed
├── docs/         # Diagrama E-R, PDFs de entrega, colección Postman
├── .env.example
├── docker-compose.yml
└── README.md
```

## Puesta en marcha

### 1. Variables de entorno

```bash
cp .env.example .env
```

```env
PORT=3000
MONGODB_URI=mongodb+srv://<usuario>:<password>@<cluster>/<bd>
JWT_SECRET=cambia_esta_clave
```

> Nunca se suben claves reales al repositorio.

### 2. Datos de prueba

```bash
cd api
npm install
npm run seed
```

### 3. Levantar la API

```bash
# Desarrollo
npm run dev

# Con Docker
docker-compose up --build
```

Comprobación: `GET https://localhost:3000/salud`

### 4. Clientes

- **Escritorio:** abrir `escritorio/` en Visual Studio y ejecutar.
- **Android:** abrir `android/` en Android Studio y ejecutar. Para HTTPS de desarrollo con certificado autofirmado se usa `network_security_config`.

## Pruebas

La colección de Postman está en `docs/postman/`. Casos clave:

- Login válido e inválido.
- Un socio que intenta acceder a datos ajenos recibe 403.
- Un bibliotecario que intenta borrar o gestionar categorías recibe 403.
- Préstamo de un ejemplar ya prestado.
- Socio sancionado o con 5 préstamos activos.
- Segunda renovación o renovación de un préstamo vencido.
- Devolución con retraso, con sanción y ejemplar liberado.
- Reseña de un libro no devuelto o duplicada.

## Flujo de trabajo en Git

- Cada integrante trabaja con su cuenta de GitHub, para que sus commits sean identificables.
- Una rama por funcionalidad (`feature/...`) y pull request a `main`.
- Mensajes de commit descriptivos.
- Cada parte del código lleva un comentario con su autor.

## División del trabajo

| Tarea | Responsable |
|---|---|
| Login, roles, JWT, perfil y sanciones | ? |
| Catálogo, ejemplares, categorías y reseñas | ? |
| Préstamos, estructura base de la API, errores y seed | ? |
| Dockerfile / docker-compose / README de despliegue y `/salud` | Jaime / Bogdan / Roberto |

## Licencia

Proyecto educativo del ciclo formativo DAM, IES Pere Maria Orts i Bosch (Benidorm).