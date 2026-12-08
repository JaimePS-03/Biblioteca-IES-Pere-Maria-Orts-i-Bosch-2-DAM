# Entrega 1: Diseño e Implementación de Base de Datos

**Sistema de Gestión de Préstamos para la Biblioteca del IES Pere Maria Orts i Bosch**

*2º DAM · Proyecto Intermodular · Curso 2026/2027*

## Datos del grupo

| Dato del grupo | Detalle | 
| ----- | ----- | 
| **Nombre del grupo** | `Grupo 1` | 
| **Repositorio GitHub** | `https://github.com/usuario/repositorio-biblioteca` | 
| **JAIME PÉREZ** | GitHub: `https://github.com/JaimePS-03` | 
| **ROBERTO LLORENS** |  GitHub: `https://github.com/Based95` | 
| **BOGDAN NEMES** |  GitHub: `https://github.com/Bogdan-nemes-coder` | 

## 1. Parte común

### 1.1. Funcionalidad básica y arquitectura de datos

El proyecto digitaliza la gestión diaria de la biblioteca del IES Pere Maria Orts i Bosch mediante un sistema multiplataforma compuesto por una aplicación de escritorio (C# WPF para personal de mostrador) y una aplicación móvil Android (Kotlin Jetpack Compose para socios), conectadas a una API REST común (Node.js + Express) sobre una única base de datos en **MongoDB Atlas**.

En esta primera entrega se define el modelo conceptual (Entidad-Relación), el modelo relacional normalizado y su implementación en MongoDB mediante cinco colecciones (`usuario`, `categoria`, `libro`, `resena` y `prestamo`), aplicando validaciones `$jsonSchema`, índices únicos y un script inicial de datos de prueba coherentes (`/bd/init_bd.js`). Todos los nombres de colecciones y campos siguen la convención del proyecto en español y minúsculas.

### 1.2. Diagrama Entidad-Relación completo

![Diagrama Entidad-Relación completo](img/Entidad-Relacion-ProyectoIntermodular.jpeg)

*Figura 1. Diagrama Entidad-Relación completo (Usuario, Reseña, Préstamo, Libro, Ejemplar y Categoría).*

### 1.3. Modelo Relacional completo

Al transformar el diagrama E-R al modelo relacional se normaliza el atributo multivaluado `autores[]` de `LIBRO` en la tabla `AUTOR_LIBRO`, se identifica `EJEMPLAR` mediante su código único vinculado a `id_libro`, y se reflejan las dos claves foráneas de `PRESTAMO` hacia `USUARIO`: `id_usuario` (socio solicitante) e `id_bibliotecario` (que admite `NULL` mientras el préstamo está en estado `solicitado` desde Android).

![Modelo Relacional completo](img/Relacional-ProyectoIntermodular.jpeg)

*Figura 2. Modelo Relacional completo normalizado previo al paso a MongoDB.*

## 2. Paso a MongoDB: diseño de colecciones, validaciones e índices

### 2.1. Justificación de embeber frente a referenciar

* **Embebido (`ejemplares` dentro de `libro`):** Los ejemplares físicos solo existen ligados a un libro concreto y siempre se consultan junto a la ficha del libro para calcular la disponibilidad en tiempo real. Embeber el array `ejemplares[]` dentro de `libro` evita uniones innecesarias y simplifica las consultas del catálogo.
* **Referenciado (`usuario`, `categoria`, `resena` y `prestamo`):**
  * `usuario` y `libro` tienen ciclo de vida propio y cambian con independencia de los préstamos o reseñas.
  * `prestamo` referencia a `id_usuario`, `id_libro` (más `codigo_ejemplar`) e `id_bibliotecario`, evitando duplicar datos y permitiendo que el historial crezca sin límite.
  * `resena` referencia a `id_usuario` e `id_libro` por el mismo motivo.
  * `categoria` se mantiene independiente y es referenciada por `libro.id_categoria` para gestionar el CRUD de categorías sin modificar documentos de libros.

### 2.2. Colección `usuario`

Almacena administradores, bibliotecarios y socios diferenciados por el campo `rol`.

* **Campos obligatorios:** `nombre`, `apellidos`, `email`, `password` (cifrada con `bcrypt`, mínimo 8 caracteres), `dni` (regex `^[0-9]{8}[A-Z]$`), `rol` (`enum: ["admin", "bibliotecario", "socio"]`), `fecha_alta`, `activo`.
* **Campos opcionales:** `fecha_nacimiento`, `telefono`, `ciudad`, `sexo`, `num_socio`, `imagen_perfil`, `sancionado_hasta`.
* **Índices únicos:** `email`, `dni` y `num_socio` (con `sparse: true` para que administradores y bibliotecarios puedan omitir el número de socio sin error de duplicado).

### 2.3. Colección `categoria`

Clasifica los libros del catálogo y solo puede ser gestionada por el rol `admin`.

* **Campos:** `nombre` (obligatorio), `descripcion` (obligatorio) e `icono` (opcional).
* **Índices únicos:** `nombre`.

### 2.4. Colección `libro`

Almacena la ficha bibliográfica y sus ejemplares físicos embebidos.

* **Campos:** `isbn` (10 o 13 dígitos), `titulo`, `autores[]`, `editorial`, `anio_publicacion`, `id_categoria` (`ObjectId`), `idioma`, `num_paginas`, `sinopsis`, `portada`, `novedad`, `valoracion_media` y `ejemplares[]` (`codigo`, `estado` con `enum`, `ubicacion`).
* **Índices únicos:** `isbn` y `ejemplares.codigo`.

### 2.5. Colección `resena`

Guarda las puntuaciones y comentarios realizados por los socios sobre libros que han devuelto.

* **Campos:** `id_usuario`, `id_libro`, `puntuacion` (entero de 1 a 5), `comentario`, `fecha` y `visible` (booleano para moderación).
* **Índices únicos:** índice compuesto `{ id_usuario: 1, id_libro: 1 }` para garantizar la regla de negocio de una única reseña por socio y libro.

### 2.6. Colección `prestamo`

Registra el ciclo de vida completo de cada préstamo (`solicitado`, `activo`, `devuelto`, `retrasado`, `cancelado`).

* **Campos:** `id_usuario`, `id_libro`, `codigo_ejemplar`, `id_bibliotecario` (`ObjectId` o `null`), `fecha_solicitud`, `fecha_prestamo`, `fecha_devolucion_prevista`, `fecha_devolucion_real`, `renovaciones` (entero de 0 a 1) y `estado`.

## 3. Datos de ejemplo y despliegue en MongoDB Atlas

El script `/bd/init_bd.js` crea las cinco colecciones con sus esquemas `$jsonSchema`, aplica los índices únicos e inserta un conjunto de datos de prueba enlazados mediante `ObjectId`:

* **4 usuarios:** 1 `admin`, 1 `bibliotecario`, 1 `socio` activo (`SOC-0001`) y 1 `socio` con sanción vigente (`SOC-0002`).
* **3 categorías:** Ciencia Ficción, Informática y Programación, e Historia.
* **2 libros con 4 ejemplares embebidos:** *Dune* y *Clean Code*, con ejemplares en estado `disponible`, `prestado` y `reservado`.
* **3 préstamos:** uno `devuelto`, uno `activo` y uno `solicitado` desde Android (`id_bibliotecario: null`).
* **1 reseña:** valoración de 5 estrellas realizada por el socio que ya devolvió el libro.

### Capturas de la base de datos en MongoDB Atlas

* Panel lateral con la base de datos y las 5 colecciones creadas (`usuario`, `categoria`, `libro`, `resena`, `prestamo`).

![Vista general](img/vistageneral.jpeg)

* Captura de las pestañas *Documents* mostrando los documentos insertados.

![Documentos categorías](img/docsCategoria.png)

![Documentos libros](img/docsLibros.png)

![Documentos prestamos](img/docsPrestamo.png)

![Documentos reseñas](img/docsResena.png)

![Documentos usuarios](img/docsUsuarios.png)

*  Captura de la pestaña *Validation* con el esquema activo.

![Validacion categorías](img/valCategoria.png)

![Validacion libros](img/valLibro.png)

![Validacion prestamos](img/valPrestamo.png)

![Validacion reseñas](img/valResena.png)

![Validacion usuarios](img/valUsuario.png)

* Captura de la pestaña *Indexes* mostrando los índices `UNIQUE` (y `SPARSE` en `num_socio`).

![Indexes categorías](img/indxCategoria.png)

![Indexes libros](img/indxLibro.png)

![Indexes prestamos](img/indxPrestamo.png)

![Indexes reseñas](img/indxResena.png)

![Indexes usuarios](img/indxUsuario.png)

