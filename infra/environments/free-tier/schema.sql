-- Esquema minimo para la demo de la Plataforma de Tutorias P2P (CUN).
-- Terraform no puede aplicar esto directamente porque RDS vive en subred
-- privada (sin acceso desde tu maquina). Ver README.md, seccion
-- "Cargar el esquema en RDS", para correrlo via SSM Session Manager
-- desde una de las instancias EC2 que sí están dentro de la VPC.

CREATE TABLE IF NOT EXISTS tutors (
    id                  TEXT PRIMARY KEY,
    name                TEXT NOT NULL,
    subjects            TEXT[] NOT NULL,
    rating              NUMERIC NOT NULL DEFAULT 0,
    rating_count        INT NOT NULL DEFAULT 0,
    available           BOOLEAN NOT NULL DEFAULT true,
    flagged_for_review  BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS students (
    id            TEXT PRIMARY KEY,
    name          TEXT NOT NULL,
    rating        NUMERIC NOT NULL DEFAULT 0,
    rating_count  INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sessions (
    id          UUID PRIMARY KEY,
    student_id  TEXT NOT NULL,
    tutor_id    TEXT NOT NULL,
    subject     TEXT NOT NULL,
    status      TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payments (
    id          UUID PRIMARY KEY,
    session_id  UUID NOT NULL REFERENCES sessions(id),
    amount_cop  NUMERIC NOT NULL,
    status      TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ratings_log (
    id          UUID PRIMARY KEY,
    session_id  UUID NOT NULL,
    tutor_id    TEXT NOT NULL,
    student_id  TEXT NOT NULL,
    rating      INT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Seed data: coincide con el mock de app/services/profile-service/index.js
-- para que el flujo end-to-end funcione en la demo del video.
INSERT INTO tutors (id, name, subjects, rating, rating_count, available) VALUES
    ('t1', 'Camila R.', ARRAY['calculo', 'algebra'], 4.8, 10, true),
    ('t2', 'Andres P.', ARRAY['programacion', 'bases-de-datos'], 4.6, 8, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO students (id, name) VALUES
    ('s1', 'Estudiante Demo')
ON CONFLICT (id) DO NOTHING;
