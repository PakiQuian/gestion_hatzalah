ALTER TABLE reports
    ADD COLUMN insumos_completion_status VARCHAR(30) NOT NULL DEFAULT 'pending',
    ADD COLUMN insumos_completed_at TIMESTAMP NULL;

ALTER TABLE consumption_logs
    MODIFY COLUMN quantity_consumed DECIMAL(10,2) NULL,
    ADD COLUMN quantity_unit VARCHAR(30) NULL;
