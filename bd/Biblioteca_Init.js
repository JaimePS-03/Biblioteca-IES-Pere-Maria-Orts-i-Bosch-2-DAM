a

// ============================================================================
// Archivo: /bd/init_bd.js
// Proyecto: Sistema de Gestión de Préstamos - Biblioteca Pere Maria (2º DAM)
// Funcionalidad: Inicializa la base de datos en MongoDB (colecciones, esquemas
//   de validación $jsonSchema, índices únicos y datos de prueba enlazados).
// Autor(es): [Nombre Integrante 1 / Integrante 2 / Integrante 3]
// Ejecución: Ejecutar en mongosh o MongoDB Compass tras `use biblioteca_pere_maria`.
// ============================================================================

// ============================================================================
// 0. LIMPIEZA PREVIA
// Funcionalidad: Elimina colecciones existentes antes de recrearlas para que
//   el script sea repetible durante pruebas sin duplicar estructuras.
// ============================================================================

db.usuario.drop();
db.categoria.drop();
db.libro.drop();
db.resena.drop();
db.prestamo.drop();

// ============================================================================
// 1. COLECCIÓN: usuario
// Funcionalidad: Crea la colección de usuarios (admin, bibliotecario y socio)
//   con validación $jsonSchema (campos obligatorios, formato de email/DNI y
//   roles permitidos) e índices únicos en email, dni y num_socio.
// ============================================================================

db.createCollection("usuario", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["nombre", "apellidos", "email", "password", "dni", "rol", "fecha_alta", "activo"],
      properties: {
        nombre: { bsonType: "string" },
        apellidos: { bsonType: "string" },
        email: {
          bsonType: "string",
          pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$",
          description: "Debe ser un email con formato válido"
        },
        password: { bsonType: "string", minLength: 8 },
        dni: {
          bsonType: "string",
          pattern: "^[0-9]{8}[A-Z]$",
          description: "8 números y 1 letra mayúscula sin guion"
        },
        fecha_nacimiento: { bsonType: ["date", "null"] },
        telefono: { bsonType: ["string", "null"] },
        ciudad: { bsonType: ["string", "null"] },
        sexo: { enum: ["Hombre", "Mujer", "Prefiero no decirlo", null] },
        rol: {
          enum: ["admin", "bibliotecario", "socio"],
          description: "Solo puede ser admin, bibliotecario o socio"
        },
        num_socio: { bsonType: ["string", "null"] },
        imagen_perfil: { bsonType: ["string", "null"] },
        fecha_alta: { bsonType: "date" },
        activo: { bsonType: "bool" },
        sancionado_hasta: { bsonType: ["date", "null"] }
      }
    }
  }
});

// Índices únicos para evitar duplicidad de cuentas, documentos y carnés de socio

db.usuario.createIndex({ email: 1 }, { unique: true });
db.usuario.createIndex({ dni: 1 }, { unique: true });
db.usuario.createIndex({ num_socio: 1 }, { unique: true, sparse: true });

// ============================================================================
// 2. COLECCIÓN: categoria
// Funcionalidad: Crea la colección de categorías temáticas con validación
//   $jsonSchema e índice único por nombre para clasificar los libros.
// ============================================================================

db.createCollection("categoria", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["nombre", "descripcion"],
      properties: {
        nombre: { bsonType: "string" },
        descripcion: { bsonType: "string" },
        icono: { bsonType: ["string", "null"] }
      }
    }
  }
});

db.categoria.createIndex({ nombre: 1 }, { unique: true });

// ============================================================================
// 3. COLECCIÓN: libro (con ejemplares embebidos)
// Funcionalidad: Crea la colección de libros con validación $jsonSchema,
//   ejemplares embebidos (código, estado y ubicación) e índices únicos en
//   isbn y ejemplares.codigo para controlar el catálogo y disponibilidad.
// ============================================================================

db.createCollection("libro", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["isbn", "titulo", "autores", "id_categoria", "idioma", "num_paginas", "ejemplares"],
      properties: {
        isbn: {
          bsonType: "string",
          pattern: "^([0-9]{10}|[0-9]{13})$",
          description: "ISBN de 10 o 13 dígitos sin guiones"
        },
        titulo: { bsonType: "string" },
        autores: {
          bsonType: "array",
          minItems: 1,
          items: { bsonType: "string" }
        },
        editorial: { bsonType: ["string", "null"] },
        anio_publicacion: { bsonType: "int", minimum: 1450, maximum: 2026 },
        id_categoria: { bsonType: "objectId" },
        idioma: { bsonType: "string" },
        num_paginas: { bsonType: "int", minimum: 1 },
        sinopsis: { bsonType: ["string", "null"] },
        portada: { bsonType: ["string", "null"] },
        novedad: { bsonType: "bool" },
        valoracion_media: { bsonType: ["double", "int"], minimum: 0, maximum: 5 },
        ejemplares: {
          bsonType: "array",
          minItems: 1,
          items: {
            bsonType: "object",
            required: ["codigo", "estado", "ubicacion"],
            properties: {
              codigo: { bsonType: "string" },
              estado: {
                enum: ["disponible", "reservado", "prestado", "deteriorado", "baja"]
              },
              ubicacion: { bsonType: "string" }
            }
          }
        }
      }
    }
  }
});

db.libro.createIndex({ isbn: 1 }, { unique: true });
db.libro.createIndex({ "ejemplares.codigo": 1 }, { unique: true });

// ============================================================================
// 4. COLECCIÓN: resena
// Funcionalidad: Crea la colección de reseñas con validación de puntuación
//   (1 a 5) e índice compuesto único (id_usuario, id_libro) para impedir que
//   un mismo socio reseñe más de una vez el mismo libro.
// ============================================================================

db.createCollection("resena", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["id_usuario", "id_libro", "puntuacion", "fecha", "visible"],
      properties: {
        id_usuario: { bsonType: "objectId" },
        id_libro: { bsonType: "objectId" },
        puntuacion: { bsonType: "int", minimum: 1, maximum: 5 },
        comentario: { bsonType: ["string", "null"] },
        fecha: { bsonType: "date" },
        visible: { bsonType: "bool" }
      }
    }
  }
});

// Un socio solo puede reseñar una vez cada libro
db.resena.createIndex({ id_usuario: 1, id_libro: 1 }, { unique: true });

// ============================================================================
// 5. COLECCIÓN: prestamo
// Funcionalidad: Crea la colección de préstamos con validación de fechas,
//   renovaciones (máximo 1) y estados del ciclo de vida (solicitado, activo,
//   devuelto, retrasado, cancelado).
// ============================================================================

db.createCollection("prestamo", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["id_usuario", "id_libro", "codigo_ejemplar", "fecha_solicitud", "renovaciones", "estado"],
      properties: {
        id_usuario: { bsonType: "objectId" },
        id_libro: { bsonType: "objectId" },
        codigo_ejemplar: { bsonType: "string" },
        id_bibliotecario: { bsonType: ["objectId", "null"] },
        fecha_solicitud: { bsonType: "date" },
        fecha_prestamo: { bsonType: ["date", "null"] },
        fecha_devolucion_prevista: { bsonType: ["date", "null"] },
        fecha_devolucion_real: { bsonType: ["date", "null"] },
        renovaciones: { bsonType: "int", minimum: 0, maximum: 1 },
        estado: {
          enum: ["solicitado", "activo", "devuelto", "retrasado", "cancelado"]
        }
      }
    }
  }
});

// ============================================================================
// 6. DATOS DE EJEMPLO (SEED ENLAZADO)
// Funcionalidad: Inserta datos iniciales coherentes y enlazados mediante
//   ObjectId para probar roles, sanciones, catálogo, ejemplares, préstamos y
//   reseñas sin depender de otras partes del sistema.
// ============================================================================

// Funcionalidad: Genera ObjectIds reutilizables para mantener la integridad
//   referencial entre usuarios, categorías, libros, préstamos y reseñas.
// Autor: [Nombre Integrante 3]

const idAdmin = new ObjectId();
const idBiblio = new ObjectId();
const idSocio1 = new ObjectId();
const idSocio2 = new ObjectId();

const idCatFiccion = new ObjectId();
const idCatInformatica = new ObjectId();
const idCatHistoria = new ObjectId();

const idLibro1 = new ObjectId();
const idLibro2 = new ObjectId();

// Funcionalidad: Inserta usuarios de ejemplo cubriendo los roles admin,
//   bibliotecario y socio, incluyendo un socio sancionado para pruebas.

db.usuario.insertMany([
  {
    _id: idAdmin,
    nombre: "Admin",
    apellidos: "Biblioteca",
    email: "admin@peremaria.es",
    password: "$2b$10$EjemploHashAdmin1234567890abcdef",
    dni: "11111111A",
    fecha_nacimiento: new Date("1985-04-10"),
    telefono: "600111222",
    ciudad: "Benidorm",
    sexo: "Prefiero no decirlo",
    rol: "admin",
    imagen_perfil: null,
    fecha_alta: new Date("2026-09-01"),
    activo: true,
    sancionado_hasta: null
  },
  {
    _id: idBiblio,
    nombre: "Laura",
    apellidos: "Gómez Pérez",
    email: "laura.biblio@peremaria.es",
    password: "$2b$10$EjemploHashBiblio1234567890abcde",
    dni: "22222222B",
    fecha_nacimiento: new Date("1990-07-22"),
    telefono: "600333444",
    ciudad: "Altea",
    sexo: "Mujer",
    rol: "bibliotecario",
    imagen_perfil: null,
    fecha_alta: new Date("2026-09-01"),
    activo: true,
    sancionado_hasta: null
  },
  {
    _id: idSocio1,
    nombre: "Carlos",
    apellidos: "Martínez Ruiz",
    email: "carlos.socio@gmail.com",
    password: "$2b$10$EjemploHashSocio11234567890abcde",
    dni: "33333333C",
    fecha_nacimiento: new Date("2004-02-15"),
    telefono: "611222333",
    ciudad: "Benidorm",
    sexo: "Hombre",
    rol: "socio",
    num_socio: "SOC-0001",
    imagen_perfil: null,
    fecha_alta: new Date("2026-10-05"),
    activo: true,
    sancionado_hasta: null
  },
  {
    _id: idSocio2,
    nombre: "Elena",
    apellidos: "Sánchez Vidal",
    email: "elena.sancionada@gmail.com",
    password: "$2b$10$EjemploHashSocio21234567890abcde",
    dni: "44444444D",
    fecha_nacimiento: new Date("2003-11-30"),
    telefono: "622333444",
    ciudad: "La Nucía",
    sexo: "Mujer",
    rol: "socio",
    num_socio: "SOC-0002",
    imagen_perfil: null,
    fecha_alta: new Date("2026-10-10"),
    activo: true,
    sancionado_hasta: new Date("2026-12-20")
  }
]);

// Funcionalidad: Inserta categorías temáticas iniciales para clasificar libros.
db.categoria.insertMany([
  {
    _id: idCatFiccion,
    nombre: "Ciencia Ficción",
    descripcion: "Novelas y relatos de ciencia ficción y distopías.",
    icono: "rocket"
  },
  {
    _id: idCatInformatica,
    nombre: "Informática y Programación",
    descripcion: "Manuales técnicos de desarrollo de software, redes y bases de datos.",
    icono: "code"
  },
  {
    _id: idCatHistoria,
    nombre: "Historia",
    descripcion: "Ensayos y obras de divulgación histórica.",
    icono: "landmark"
  }
]);

// Funcionalidad: Inserta libros enlazados a su categoría con ejemplares
//   embebidos en distintos estados (prestado, reservado, disponible).
db.libro.insertMany([
  {
    _id: idLibro1,
    isbn: "9788497592208",
    titulo: "Dune",
    autores: ["Frank Herbert"],
    editorial: "Debolsillo",
    anio_publicacion: NumberInt(1965),
    id_categoria: idCatFiccion,
    idioma: "Español",
    num_paginas: NumberInt(784),
    sinopsis: "En el desértico planeta Arrakis, la lucha por el control de la especia melange decide el destino del universo.",
    portada: "https://ejemplo.com/portadas/dune.jpg",
    novedad: false,
    valoracion_media: 5.0,
    ejemplares: [
      { codigo: "EJ-DUNE-01", estado: "prestado", ubicacion: "Pasillo A - Estante 2" },
      { codigo: "EJ-DUNE-02", estado: "disponible", ubicacion: "Pasillo A - Estante 2" }
    ]
  },
  {
    _id: idLibro2,
    isbn: "9780132350884",
    titulo: "Clean Code",
    autores: ["Robert C. Martin"],
    editorial: "Prentice Hall",
    anio_publicacion: NumberInt(2008),
    id_categoria: idCatInformatica,
    idioma: "Inglés",
    num_paginas: NumberInt(464),
    sinopsis: "Guía práctica de principios, patrones y buenas prácticas para escribir código limpio y mantenible.",
    portada: "https://ejemplo.com/portadas/cleancode.jpg",
    novedad: true,
    valoracion_media: 4.0,
    ejemplares: [
      { codigo: "EJ-CC-01", estado: "reservado", ubicacion: "Pasillo C - Estante 1" },
      { codigo: "EJ-CC-02", estado: "disponible", ubicacion: "Pasillo C - Estante 1" }
    ]
  }
]);

// Funcionalidad: Inserta préstamos de prueba en estados devuelto, activo y
//   solicitado vinculados a socio, libro, ejemplar y bibliotecario.

db.prestamo.insertMany([
  {
    id_usuario: idSocio1,
    id_libro: idLibro1,
    codigo_ejemplar: "EJ-DUNE-02",
    id_bibliotecario: idBiblio,
    fecha_solicitud: new Date("2026-11-01"),
    fecha_prestamo: new Date("2026-11-01"),
    fecha_devolucion_prevista: new Date("2026-11-16"),
    fecha_devolucion_real: new Date("2026-11-14"),
    renovaciones: NumberInt(0),
    estado: "devuelto"
  },
  {
    id_usuario: idSocio1,
    id_libro: idLibro1,
    codigo_ejemplar: "EJ-DUNE-01",
    id_bibliotecario: idBiblio,
    fecha_solicitud: new Date("2026-12-01"),
    fecha_prestamo: new Date("2026-12-01"),
    fecha_devolucion_prevista: new Date("2026-12-16"),
    fecha_devolucion_real: null,
    renovaciones: NumberInt(0),
    estado: "activo"
  },
  {
    id_usuario: idSocio1,
    id_libro: idLibro2,
    codigo_ejemplar: "EJ-CC-01",
    id_bibliotecario: null,
    fecha_solicitud: new Date("2026-12-08"),
    fecha_prestamo: null,
    fecha_devolucion_prevista: null,
    fecha_devolucion_real: null,
    renovaciones: NumberInt(0),
    estado: "solicitado"
  }
]);

// Funcionalidad: Inserta una reseña de prueba del socio1 sobre un libro ya
//   devuelto, cumpliendo la regla de negocio de reseñar solo obras devueltas.

db.resena.insertOne({
  id_usuario: idSocio1,
  id_libro: idLibro1,
  puntuacion: NumberInt(5),
  comentario: "Un clásico imprescindible de la ciencia ficción, muy bien conservado.",
  fecha: new Date("2026-11-15"),
  visible: true
});


// Funcionalidad: Confirma por consola que el script ha finalizado correctamente.
print("Base de datos inicializada correctamente con 5 colecciones, validaciones, índices y datos de prueba.");