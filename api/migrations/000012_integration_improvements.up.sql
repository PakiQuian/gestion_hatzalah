-- ============================================================
-- Report: reporter tracking + soft delete
-- ============================================================

ALTER TABLE reports
    ADD COLUMN reporter_volunteer_fk BIGINT UNSIGNED NULL,
    ADD COLUMN deleted_at TIMESTAMP NULL;

ALTER TABLE reports
    ADD CONSTRAINT fk_reports_reporter_volunteer FOREIGN KEY (reporter_volunteer_fk) REFERENCES volunteers(id);

-- ============================================================
-- Orders: destination polymorphism + delivery tracking + soft delete
-- ============================================================

ALTER TABLE orders
    MODIFY COLUMN destination_volunteer_fk BIGINT UNSIGNED NULL,
    ADD COLUMN destination_institution_fk BIGINT UNSIGNED NULL,
    ADD COLUMN destination_headquarter_fk BIGINT UNSIGNED NULL,
    ADD COLUMN delivered_at TIMESTAMP NULL,
    ADD COLUMN delivered_by_user_fk BIGINT UNSIGNED NULL,
    ADD COLUMN deleted_at TIMESTAMP NULL;

ALTER TABLE orders
    ADD CONSTRAINT fk_orders_destination_institution FOREIGN KEY (destination_institution_fk) REFERENCES institutions(id),
    ADD CONSTRAINT fk_orders_destination_headquarter FOREIGN KEY (destination_headquarter_fk) REFERENCES headquarters(id),
    ADD CONSTRAINT fk_orders_delivered_by_user FOREIGN KEY (delivered_by_user_fk) REFERENCES users(id);

-- ============================================================
-- Soft deletes for sensitive entities
-- ============================================================

ALTER TABLE consumption_logs ADD COLUMN deleted_at TIMESTAMP NULL;
ALTER TABLE emergencies ADD COLUMN deleted_at TIMESTAMP NULL;
ALTER TABLE volunteers ADD COLUMN deleted_at TIMESTAMP NULL;
