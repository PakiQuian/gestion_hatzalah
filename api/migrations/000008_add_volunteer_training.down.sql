DROP TABLE IF EXISTS volunteer_training_progress;
DROP TABLE IF EXISTS training_phases;
ALTER TABLE volunteers DROP COLUMN status;
DELETE FROM roles WHERE name IN ('volunteer_in_training', 'volunteer_admin');
