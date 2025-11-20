ALTER TABLE reports DROP FOREIGN KEY fk_reports_emergency;

ALTER TABLE reports DROP INDEX uq_reports_emergency_fk;

ALTER TABLE reports DROP COLUMN emergency_fk;
