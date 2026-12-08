/**
 * Archivo: Datos_Prueba.js
 * Funcionalidad: Carga datos iniciales de prueba en la base de datos para poder
 * probar el modelo y trabajar sin depender de otras partes del sistema.
 * Autor(es): [Nombre Integrante 1 / Integrante 2 / Integrante 3]
 */

// --------------------------------------------------------------------------
// 1. USUARIO
// Funcionalidad: Inserta usuarios de prueba con distintos roles ("socio" y
// "bibliotecario") para probar permisos, perfiles y asignación de préstamos.
// --------------------------------------------------------------------------
db.Usuario.insertMany([
  {
    _id: "U001",
    nombre: "Carlos",
    apellidos: "García López",
    email: "carlos@gmail.com",
    password: "1234",
    dni: "12345678A",
    fecha_nacimiento: ISODate("1998-05-12"),
    telefono: "600123456",
    ciudad: "Altea",
    sexo: "Hombre",
    rol: "socio",
    num_socio: "S001",
    imagen_perfil: "carlos.jpg",
    fecha_alta: ISODate("2024-01-15"),
    activo: true,
    sancionado_hasta: null
  },
  {
    _id: "U002",
    nombre: "Laura",
    apellidos: "Martínez Pérez",
    email: "laura@gmail.com",
    password: "1234",
    dni: "23456789B",
    fecha_nacimiento: ISODate("2000-08-20"),
    telefono: "611234567",
    ciudad: "Benidorm",
    sexo: "Mujer",
    rol: "socio",
    num_socio: "S002",
    imagen_perfil: "laura.jpg",
    fecha_alta: ISODate("2024-03-10"),
    activo: true,
    sancionado_hasta: null
  },
  {
    _id: "U003",
    nombre: "Miguel",
    apellidos: "Sánchez Ruiz",
    email: "miguel@gmail.com",
    password: "1234",
    dni: "34567890C",
    fecha_nacimiento: ISODate("1995-11-03"),
    telefono: "622345678",
    ciudad: "Altea",
    sexo: "Hombre",
    rol: "socio",
    num_socio: "S003",
    imagen_perfil: "miguel.jpg",
    fecha_alta: ISODate("2025-02-01"),
    activo: true,
    sancionado_hasta: null
  },
  {
    _id: "U004",
    nombre: "Ana",
    apellidos: "Fernández Torres",
    email: "ana@biblioteca.com",
    password: "1234",
    dni: "45678901D",
    fecha_nacimiento: ISODate("1985-04-15"),
    telefono: "633456789",
    ciudad: "Altea",
    sexo: "Mujer",
    rol: "bibliotecario",
    num_socio: null,
    imagen_perfil: "ana.jpg",
    fecha_alta: ISODate("2020-06-01"),
    activo: true,
    sancionado_hasta: null
  },
  {
    _id: "U005",
    nombre: "Pedro",
    apellidos: "Navarro Gómez",
    email: "pedro@biblioteca.com",
    password: "1234",
    dni: "56789012E",
    fecha_nacimiento: ISODate("1990-09-22"),
    telefono: "644567890",
    ciudad: "La Nucía",
    sexo: "Hombre",
    rol: "bibliotecario",
    num_socio: null,
    imagen_perfil: "pedro.jpg",
    fecha_alta: ISODate("2021-01-10"),
    activo: true,
    sancionado_hasta: null
  }
]);

// --------------------------------------------------------------------------
// 2. CATEGORIA
// Funcionalidad: Inserta categorías literarias base para clasificar los libros
// del catálogo y filtrar por temática.
// --------------------------------------------------------------------------

db.Categoria.insertMany([
  {
    _id: "C001",
    nombre: "Fantasía",
    descripcion: "Libros de mundos fantásticos y magia.",
    icono: "fantasia.png"
  },
  {
    _id: "C002",
    nombre: "Ciencia ficción",
    descripcion: "Historias futuristas y tecnología.",
    icono: "ciencia-ficcion.png"
  },
  {
    _id: "C003",
    nombre: "Misterio",
    descripcion: "Novelas de investigación y suspense.",
    icono: "misterio.png"
  },
  {
    _id: "C004",
    nombre: "Romance",
    descripcion: "Historias centradas en relaciones amorosas.",
    icono: "romance.png"
  },
  {
    _id: "C005",
    nombre: "Historia",
    descripcion: "Libros sobre acontecimientos históricos.",
    icono: "historia.png"
  }
]);

// --------------------------------------------------------------------------
// 3. LIBRO
// Funcionalidad: Inserta obras del catálogo enlazadas mediante categoria_id
// con sus datos bibliográficos y valoración media inicial.
// --------------------------------------------------------------------------

db.Libro.insertMany([
  {
    _id: "L001",
    isbn: "9788498387081",
    titulo: "El nombre del viento",
    autores: ["Patrick Rothfuss"],
    editorial: "Plaza & Janés",
    anio_publicacion: 2007,
    idioma: "Español",
    num_paginas: 880,
    sinopsis: "La historia de Kvothe, un personaje legendario.",
    portada: "nombre-viento.jpg",
    novedad: false,
    valoracion_media: 4.8,
    categoria_id: "C001"
  },
  {
    _id: "L002",
    isbn: "9788497592208",
    titulo: "Dune",
    autores: ["Frank Herbert"],
    editorial: "Debolsillo",
    anio_publicacion: 1965,
    idioma: "Español",
    num_paginas: 784,
    sinopsis: "Una historia de política y supervivencia en Arrakis.",
    portada: "dune.jpg",
    novedad: false,
    valoracion_media: 4.7,
    categoria_id: "C002"
  },
  {
    _id: "L003",
    isbn: "9788498382693",
    titulo: "El código Da Vinci",
    autores: ["Dan Brown"],
    editorial: "Planeta",
    anio_publicacion: 2003,
    idioma: "Español",
    num_paginas: 624,
    sinopsis: "Un profesor investiga un misterioso asesinato.",
    portada: "codigo-da-vinci.jpg",
    novedad: false,
    valoracion_media: 4.2,
    categoria_id: "C003"
  },
  {
    _id: "L004",
    isbn: "9788408172170",
    titulo: "Orgullo y prejuicio",
    autores: ["Jane Austen"],
    editorial: "Austral",
    anio_publicacion: 1813,
    idioma: "Español",
    num_paginas: 432,
    sinopsis: "Una novela sobre amor y diferencias sociales.",
    portada: "orgullo-prejuicio.jpg",
    novedad: false,
    valoracion_media: 4.6,
    categoria_id: "C004"
  },
  {
    _id: "L005",
    isbn: "9788497593793",
    titulo: "Los pilares de la Tierra",
    autores: ["Ken Follett"],
    editorial: "Debolsillo",
    anio_publicacion: 1989,
    idioma: "Español",
    num_paginas: 1040,
    sinopsis: "La construcción de una catedral en la Edad Media.",
    portada: "pilares-tierra.jpg",
    novedad: false,
    valoracion_media: 4.5,
    categoria_id: "C005"
  }
]);

// --------------------------------------------------------------------------
// 4. EJEMPLAR
// Funcionalidad: Inserta copias físicas asociadas a cada libro (libro_id) con
// su ubicación y estado ("disponible" o "prestado") para controlar el stock.
// --------------------------------------------------------------------------

db.Ejemplar.insertMany([
  {
    _id: "E001",
    codigo: "E001",
    estado: "disponible",
    ubicacion: "Estantería A1",
    libro_id: "L001"
  },
  {
    _id: "E002",
    codigo: "E002",
    estado: "prestado",
    ubicacion: "Estantería B2",
    libro_id: "L002"
  },
  {
    _id: "E003",
    codigo: "E003",
    estado: "disponible",
    ubicacion: "Estantería C1",
    libro_id: "L003"
  },
  {
    _id: "E004",
    codigo: "E004",
    estado: "disponible",
    ubicacion: "Estantería D3",
    libro_id: "L004"
  },
  {
    _id: "E005",
    codigo: "E005",
    estado: "prestado",
    ubicacion: "Estantería E2",
    libro_id: "L005"
  }
]);

// --------------------------------------------------------------------------
// 5. RESEÑA
// Funcionalidad: Inserta valoraciones y comentarios de socios sobre libros
// (usuario_id y libro_id) para comprobar el historial y las opiniones.
// --------------------------------------------------------------------------

db.Reseña.insertMany([
  {
    _id: "R001",
    puntuacion: 5,
    comentario: "Una historia fantástica, muy recomendable.",
    fecha: ISODate("2025-01-15"),
    visible: true,
    usuario_id: "U001",
    libro_id: "L001"
  },
  {
    _id: "R002",
    puntuacion: 5,
    comentario: "Un universo increíble y muy bien construido.",
    fecha: ISODate("2025-02-20"),
    visible: true,
    usuario_id: "U002",
    libro_id: "L002"
  },
  {
    _id: "R003",
    puntuacion: 4,
    comentario: "Muy interesante, mantiene el suspense.",
    fecha: ISODate("2025-03-12"),
    visible: true,
    usuario_id: "U003",
    libro_id: "L003"
  },
  {
    _id: "R004",
    puntuacion: 5,
    comentario: "Una novela preciosa y entretenida.",
    fecha: ISODate("2025-04-05"),
    visible: true,
    usuario_id: "U001",
    libro_id: "L004"
  },
  {
    _id: "R005",
    puntuacion: 4,
    comentario: "Muy buena ambientación histórica.",
    fecha: ISODate("2025-05-18"),
    visible: true,
    usuario_id: "U002",
    libro_id: "L005"
  }
]);

// --------------------------------------------------------------------------
// 6. PRESTAMO
// Funcionalidad: Inserta préstamos en estados "activo" y "devuelto" enlazando
// socio (usuario_id), bibliotecario (bibliotecario_id) y ejemplar (ejemplar_codigo).
// --------------------------------------------------------------------------

db.Prestamo.insertMany([
  {
    _id: "P001",
    fecha_solicitud: ISODate("2025-01-10"),
    fecha_prestamo: ISODate("2025-01-11"),
    fecha_devolucion_prevista: ISODate("2025-01-25"),
    fecha_devolucion_real: ISODate("2025-01-23"),
    renovaciones: 0,
    estado: "devuelto",
    usuario_id: "U001",
    bibliotecario_id: "U004",
    ejemplar_codigo: "E001"
  },
  {
    _id: "P002",
    fecha_solicitud: ISODate("2025-02-05"),
    fecha_prestamo: ISODate("2025-02-06"),
    fecha_devolucion_prevista: ISODate("2025-02-20"),
    fecha_devolucion_real: null,
    renovaciones: 1,
    estado: "activo",
    usuario_id: "U002",
    bibliotecario_id: "U004",
    ejemplar_codigo: "E002"
  },
  {
    _id: "P003",
    fecha_solicitud: ISODate("2025-03-01"),
    fecha_prestamo: ISODate("2025-03-02"),
    fecha_devolucion_prevista: ISODate("2025-03-16"),
    fecha_devolucion_real: ISODate("2025-03-15"),
    renovaciones: 0,
    estado: "devuelto",
    usuario_id: "U003",
    bibliotecario_id: "U005",
    ejemplar_codigo: "E003"
  },
  {
    _id: "P004",
    fecha_solicitud: ISODate("2025-04-10"),
    fecha_prestamo: ISODate("2025-04-11"),
    fecha_devolucion_prevista: ISODate("2025-04-25"),
    fecha_devolucion_real: null,
    renovaciones: 0,
    estado: "activo",
    usuario_id: "U001",
    bibliotecario_id: "U005",
    ejemplar_codigo: "E004"
  },
  {
    _id: "P005",
    fecha_solicitud: ISODate("2025-05-02"),
    fecha_prestamo: ISODate("2025-05-03"),
    fecha_devolucion_prevista: ISODate("2025-05-17"),
    fecha_devolucion_real: ISODate("2025-05-16"),
    renovaciones: 2,
    estado: "devuelto",
    usuario_id: "U002",
    bibliotecario_id: "U004",
    ejemplar_codigo: "E005"
  }
]);
