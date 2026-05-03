ALTER TABLE consumption_logs
    DROP COLUMN quantity_unit,
    MODIFY COLUMN quantity_consumed INTEGER NULL;

ALTER TABLE reports
    DROP COLUMN insumos_completed_at,
    DROP COLUMN insumos_completion_status;
