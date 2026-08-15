-- Script de Creación de la Base de Datos para TalentFlow AI

-- 1. Crear tabla de Vacantes
CREATE TABLE IF NOT EXISTS vacantes (
    id SERIAL PRIMARY KEY,
    nombre_puesto VARCHAR(100) NOT NULL,
    descripcion TEXT,
    requisitos_tecnicos TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Crear tabla de Postulaciones
CREATE TABLE IF NOT EXISTS postulaciones (
    id SERIAL PRIMARY KEY,
    ticket_id VARCHAR(50) UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    telefono VARCHAR(20),
    vacante_id INT REFERENCES vacantes(id) ON DELETE CASCADE,
    score INT CHECK (score BETWEEN 0 AND 100),
    clasificacion VARCHAR(30),
    resumen_perfil TEXT,
    habilidades_clave TEXT[],
    preguntas_entrevista TEXT[],
    estado_revision VARCHAR(30) DEFAULT 'Pendiente',
    fecha_postulacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);