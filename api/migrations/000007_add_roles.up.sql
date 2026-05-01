CREATE TABLE roles (
    id   SMALLINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE
);

INSERT INTO roles (name) VALUES
    ('admin'),
    ('volunteer'),
    ('inventory_admin'),
    ('event_admin'),
    ('emergency_admin');

CREATE TABLE user_roles (
    user_id BIGINT UNSIGNED NOT NULL,
    role_id SMALLINT        NOT NULL,
    PRIMARY KEY (user_id, role_id),
    CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_user_roles_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
);

-- Migrate existing volunteers → volunteer role
INSERT INTO user_roles (user_id, role_id)
SELECT DISTINCT v.user_fk, r.id
FROM volunteers v
CROSS JOIN roles r
WHERE r.name = 'volunteer';
