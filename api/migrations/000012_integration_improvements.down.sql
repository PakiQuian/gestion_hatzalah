ALTER TABLE orders
    DROP FOREIGN KEY fk_orders_delivered_by_user,
    DROP FOREIGN KEY fk_orders_destination_headquarter,
    DROP FOREIGN KEY fk_orders_destination_institution;

ALTER TABLE orders
    MODIFY COLUMN destination_volunteer_fk BIGINT UNSIGNED NOT NULL,
    DROP COLUMN destination_institution_fk,
    DROP COLUMN destination_headquarter_fk,
    DROP COLUMN delivered_at,
    DROP COLUMN delivered_by_user_fk,
    DROP COLUMN deleted_at;

ALTER TABLE reports
    DROP FOREIGN KEY fk_reports_reporter_volunteer;

ALTER TABLE reports
    DROP COLUMN reporter_volunteer_fk,
    DROP COLUMN deleted_at;

ALTER TABLE consumption_logs DROP COLUMN deleted_at;
ALTER TABLE emergencies DROP COLUMN deleted_at;
ALTER TABLE volunteers DROP COLUMN deleted_at;
