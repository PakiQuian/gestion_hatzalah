CREATE TABLE IF NOT EXISTS responsible_headquarters (
    user_fk          BIGINT UNSIGNED NOT NULL,
    headquarter_fk   BIGINT UNSIGNED NOT NULL,
    created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at       DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (user_fk, headquarter_fk),
    CONSTRAINT fk_resphq_users        FOREIGN KEY (user_fk)        REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_resphq_headquarters FOREIGN KEY (headquarter_fk) REFERENCES headquarters(id) ON DELETE CASCADE
);
