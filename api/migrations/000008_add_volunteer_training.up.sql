INSERT IGNORE INTO roles (name) VALUES ('volunteer_in_training'), ('volunteer_admin');

SET @_col_exists := (SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'volunteers' AND COLUMN_NAME = 'status');
SET @_sql := IF(@_col_exists = 0, 'ALTER TABLE volunteers ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT \'active\'', 'SELECT 1');
PREPARE _stmt FROM @_sql;
EXECUTE _stmt;
DEALLOCATE PREPARE _stmt;

CREATE TABLE IF NOT EXISTS training_phases (
    id            SMALLINT     PRIMARY KEY AUTO_INCREMENT,
    name          VARCHAR(100) NOT NULL,
    description   TEXT,
    display_order SMALLINT     NOT NULL DEFAULT 0,
    required      BOOLEAN      NOT NULL DEFAULT TRUE
);

INSERT IGNORE INTO training_phases (id, name, description, display_order, required) VALUES
    (1, 'Registro inicial',           'Completar el formulario de registro y datos personales del aspirante', 1, TRUE),
    (2, 'Verificación de documentos', 'Presentar DNI, certificado de buena conducta y antecedentes médicos', 2, TRUE),
    (3, 'Curso de primeros auxilios', 'Aprobar el curso básico de primeros auxilios (RCP, DEA)', 3, TRUE),
    (4, 'Examen teórico',             'Aprobar el examen escrito sobre protocolos y procedimientos de Hatzalah', 4, TRUE),
    (5, 'Examen práctico',            'Aprobar la evaluación práctica de habilidades clínicas', 5, TRUE),
    (6, 'Capacitación en equipos',    'Completar la capacitación en uso de equipamiento y comunicación por radio', 6, TRUE),
    (7, 'Período de observación',     'Acompañar en al menos 5 servicios como observador antes del alta', 7, TRUE);

CREATE TABLE IF NOT EXISTS volunteer_training_progress (
    id               BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    volunteer_fk     BIGINT UNSIGNED NOT NULL,
    phase_fk         SMALLINT        NOT NULL,
    completed_at     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    notes            TEXT,
    completed_by_fk  BIGINT UNSIGNED NOT NULL,
    UNIQUE KEY uk_volunteer_phase (volunteer_fk, phase_fk),
    CONSTRAINT fk_vtp_volunteer    FOREIGN KEY (volunteer_fk)    REFERENCES volunteers(id) ON DELETE CASCADE,
    CONSTRAINT fk_vtp_phase        FOREIGN KEY (phase_fk)        REFERENCES training_phases(id) ON DELETE CASCADE,
    CONSTRAINT fk_vtp_completed_by FOREIGN KEY (completed_by_fk) REFERENCES users(id)
);
