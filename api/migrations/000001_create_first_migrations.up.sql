-- Tablas de Usuarios, Instituciones y Voluntarios
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    mail VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100),
    lastname VARCHAR(100),
    phone VARCHAR(50),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE institutions (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    address VARCHAR(255),
    phone VARCHAR(50),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE headquarters (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    address VARCHAR(255),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE volunteers (
    id SERIAL PRIMARY KEY,
    volunteer_number VARCHAR(50) UNIQUE,
    user_fk BIGINT UNSIGNED NOT NULL,
    entry_date DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tablas de Eventos
CREATE TABLE event_types (
    id SERIAL PRIMARY KEY,
    event_type_name VARCHAR(100) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE events (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    event_datetime TIMESTAMP,
    location VARCHAR(255),
    max_participants INTEGER,
    is_mandatory BOOLEAN,
    event_type_fk BIGINT UNSIGNED NOT NULL,
    institution_location_fk BIGINT UNSIGNED,
    headquarter_location_fk BIGINT UNSIGNED,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tablas de Inventario
CREATE TABLE item_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE items (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    is_traceable BOOLEAN,
    requires_maintenance BOOLEAN,
    maintenance_interval_days INTEGER,
    item_category_fk BIGINT UNSIGNED NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE inventory_instances (
    id SERIAL PRIMARY KEY,
    item_fk BIGINT UNSIGNED NOT NULL,
    lot_number VARCHAR(100),
    serial_number VARCHAR(100) UNIQUE,
    expiration_date DATE,
    last_maintenance DATE,
    next_maintenance DATE,
    headquarter_fk BIGINT UNSIGNED,
    institution_fk BIGINT UNSIGNED,
    volunteer_fk BIGINT UNSIGNED,
    status VARCHAR(50),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE item_requests (
    id SERIAL PRIMARY KEY,
    requester_volunteer_fk BIGINT UNSIGNED NOT NULL,
    source_headquarter_fk BIGINT UNSIGNED NOT NULL,
    item_fk BIGINT UNSIGNED NOT NULL,
    quantity INTEGER,
    request_date DATE,
    is_ready BOOLEAN,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tablas de Reportes y Emergencias
CREATE TABLE reports (
    id SERIAL PRIMARY KEY,
    report_number VARCHAR(50) NOT NULL UNIQUE,
    general_impression TEXT,
    main_complaint TEXT,
    allergies TEXT,
    past_history TEXT,
    current_medications TEXT,
    last_intake VARCHAR(255),
    prior_events TEXT,
    transfer_made BOOLEAN,
    transfer_destination VARCHAR(255),
    ambulance_present VARCHAR(100),
    refusal_of_care BOOLEAN,
    general_observations TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE emergencies (
    id SERIAL PRIMARY KEY,
    address VARCHAR(255),
    datetime TIMESTAMP,
    report_fk BIGINT UNSIGNED UNIQUE,
    patient_name VARCHAR(100),
    patient_lastname VARCHAR(100),
    patient_age INTEGER,
    patient_dni VARCHAR(50),
    patient_sex VARCHAR(50),
    patient_phone VARCHAR(50),
    call_reason TEXT,
    arrival_datetime TIMESTAMP,
    end_service_datetime TIMESTAMP,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tablas de detalle asociadas a Reportes
CREATE TABLE vital_signs (
    id SERIAL PRIMARY KEY,
    report_fk BIGINT UNSIGNED NOT NULL,
    record_time TIME,
    pulse INTEGER,
    ventilation INTEGER,
    avpu_scale VARCHAR(50),
    glucose DOUBLE,
    temperature DOUBLE,
    skin_condition VARCHAR(100),
    pupil_condition VARCHAR(100),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE injuries (
    id SERIAL PRIMARY KEY,
    report_fk BIGINT UNSIGNED NOT NULL,
    injury_type VARCHAR(255),
    location VARCHAR(255),
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE glasgow_coma_scales (
    id SERIAL PRIMARY KEY,
    report_fk BIGINT UNSIGNED NOT NULL,
    record_time TIME,
    eyes INTEGER,
    verbal INTEGER,
    motor INTEGER,
    total_score INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE applied_treatments (
    id SERIAL PRIMARY KEY,
    report_fk BIGINT UNSIGNED NOT NULL,
    treatment_type VARCHAR(255),
    details TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE apgar_scores (
    id SERIAL PRIMARY KEY,
    report_fk BIGINT UNSIGNED NOT NULL,
    score_minute INTEGER,
    appearance INTEGER,
    pulse INTEGER,
    grimace INTEGER,
    activity INTEGER,
    respiration INTEGER,
    total_score INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE consumption_logs (
    id SERIAL PRIMARY KEY,
    instance_fk BIGINT UNSIGNED NOT NULL,
    volunteer_fk BIGINT UNSIGNED NOT NULL,
    report_fk BIGINT UNSIGNED,
    consumption_date TIMESTAMP,
    quantity_consumed INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tablas Intermedias (para relaciones Muchos a Muchos)
CREATE TABLE responsible_institutions (
    user_fk BIGINT UNSIGNED NOT NULL,
    institution_fk BIGINT UNSIGNED NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (user_fk, institution_fk)
);

CREATE TABLE event_attenders (
    user_fk BIGINT UNSIGNED NOT NULL,
    event_fk BIGINT UNSIGNED NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (user_fk, event_fk)
);

CREATE TABLE volunteers_x_emergencies (
    volunteer_fk BIGINT UNSIGNED NOT NULL,
    emergency_fk BIGINT UNSIGNED NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (volunteer_fk, emergency_fk)
);

-- Relaciones de Volunteers y ResponsibleInstitution
ALTER TABLE volunteers ADD CONSTRAINT fk_volunteers_users FOREIGN KEY (user_fk) REFERENCES users(id);
ALTER TABLE responsible_institutions ADD CONSTRAINT fk_respinst_users FOREIGN KEY (user_fk) REFERENCES users(id);
ALTER TABLE responsible_institutions ADD CONSTRAINT fk_respinst_institutions FOREIGN KEY (institution_fk) REFERENCES institutions(id);

-- Relaciones de Eventos
ALTER TABLE events ADD CONSTRAINT fk_events_eventtype FOREIGN KEY (event_type_fk) REFERENCES event_types(id);
ALTER TABLE events ADD CONSTRAINT fk_events_institutions FOREIGN KEY (institution_location_fk) REFERENCES institutions(id);
ALTER TABLE events ADD CONSTRAINT fk_events_headquarters FOREIGN KEY (headquarter_location_fk) REFERENCES headquarters(id);
ALTER TABLE event_attenders ADD CONSTRAINT fk_eventattend_users FOREIGN KEY (user_fk) REFERENCES users(id);
ALTER TABLE event_attenders ADD CONSTRAINT fk_eventattend_events FOREIGN KEY (event_fk) REFERENCES events(id);

-- Relaciones de Emergencias
ALTER TABLE emergencies ADD CONSTRAINT fk_emergency_reports FOREIGN KEY (report_fk) REFERENCES reports(id);
ALTER TABLE volunteers_x_emergencies ADD CONSTRAINT fk_volsemerg_volunteers FOREIGN KEY (volunteer_fk) REFERENCES volunteers(id);
ALTER TABLE volunteers_x_emergencies ADD CONSTRAINT fk_volsemerg_emergency FOREIGN KEY (emergency_fk) REFERENCES emergencies(id);

-- Relaciones de detalles de Reportes
ALTER TABLE vital_signs ADD CONSTRAINT fk_vitalsigns_reports FOREIGN KEY (report_fk) REFERENCES reports(id);
ALTER TABLE injuries ADD CONSTRAINT fk_injuries_reports FOREIGN KEY (report_fk) REFERENCES reports(id);
ALTER TABLE glasgow_coma_scales ADD CONSTRAINT fk_glasgow_reports FOREIGN KEY (report_fk) REFERENCES reports(id);
ALTER TABLE applied_treatments ADD CONSTRAINT fk_treatments_reports FOREIGN KEY (report_fk) REFERENCES reports(id);
ALTER TABLE apgar_scores ADD CONSTRAINT fk_apgar_reports FOREIGN KEY (report_fk) REFERENCES reports(id);

-- Relaciones de Inventario y Consumo
ALTER TABLE items ADD CONSTRAINT fk_items_itemcategories FOREIGN KEY (item_category_fk) REFERENCES item_categories(id);
ALTER TABLE inventory_instances ADD CONSTRAINT fk_inventory_items FOREIGN KEY (item_fk) REFERENCES items(id);
ALTER TABLE item_requests ADD CONSTRAINT fk_itemreq_volunteers FOREIGN KEY (requester_volunteer_fk) REFERENCES volunteers(id);
ALTER TABLE item_requests ADD CONSTRAINT fk_itemreq_headquarters FOREIGN KEY (source_headquarter_fk) REFERENCES headquarters(id);
ALTER TABLE item_requests ADD CONSTRAINT fk_itemreq_items FOREIGN KEY (item_fk) REFERENCES items(id);
ALTER TABLE consumption_logs ADD CONSTRAINT fk_consumption_inventory FOREIGN KEY (instance_fk) REFERENCES inventory_instances(id);
ALTER TABLE consumption_logs ADD CONSTRAINT fk_consumption_volunteers FOREIGN KEY (volunteer_fk) REFERENCES volunteers(id);
ALTER TABLE consumption_logs ADD CONSTRAINT fk_consumption_reports FOREIGN KEY (report_fk) REFERENCES reports(id);

-- Relaciones de Inventario y su dueño
ALTER TABLE inventory_instances ADD CONSTRAINT fk_inventory_headquarters FOREIGN KEY (headquarter_fk) REFERENCES headquarters(id);
ALTER TABLE inventory_instances ADD CONSTRAINT fk_inventory_institutions FOREIGN KEY (institution_fk) REFERENCES institutions(id);
ALTER TABLE inventory_instances ADD CONSTRAINT fk_inventory_volunteers FOREIGN KEY (volunteer_fk) REFERENCES volunteers(id);
