ALTER TABLE reports ADD COLUMN emergency_fk BIGINT UNSIGNED;

UPDATE reports r
JOIN emergencies e ON e.report_fk = r.id
SET r.emergency_fk = e.id;

DELETE FROM reports
WHERE emergency_fk IS NULL;

ALTER TABLE reports MODIFY COLUMN emergency_fk BIGINT UNSIGNED NOT NULL DEFAULT 0;

ALTER TABLE reports ADD CONSTRAINT uq_reports_emergency_fk UNIQUE (emergency_fk);

ALTER TABLE reports ADD CONSTRAINT fk_reports_emergency
FOREIGN KEY (emergency_fk) REFERENCES emergencies(id) ON DELETE CASCADE;
