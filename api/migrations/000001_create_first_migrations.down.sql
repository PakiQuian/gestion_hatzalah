-- Primero eliminamos las tablas intermedias
DROP TABLE IF EXISTS volunteers_x_emergencies;
DROP TABLE IF EXISTS event_attenders;
DROP TABLE IF EXISTS responsible_institutions;

-- Después eliminamos las tablas dependientes
DROP TABLE IF EXISTS consumption_logs;
DROP TABLE IF EXISTS apgar_scores;
DROP TABLE IF EXISTS applied_treatments;
DROP TABLE IF EXISTS glasgow_coma_scales;
DROP TABLE IF EXISTS injuries;
DROP TABLE IF EXISTS vital_signs;
DROP TABLE IF EXISTS emergencies;
DROP TABLE IF EXISTS reports;
DROP TABLE IF EXISTS item_requests;
DROP TABLE IF EXISTS inventory_instances;
DROP TABLE IF EXISTS items;
DROP TABLE IF EXISTS item_categories;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS event_types;

-- Finalmente eliminamos las tablas principales
DROP TABLE IF EXISTS volunteers;
DROP TABLE IF EXISTS headquarters;
DROP TABLE IF EXISTS institutions;
DROP TABLE IF EXISTS users;
