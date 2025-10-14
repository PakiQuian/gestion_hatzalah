-- =================================================================
-- PARTE 1: CREACIÓN DE TABLAS
-- =================================================================

-- Tablas de Usuarios, Instituciones y Doctores
CREATE TABLE Users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    mail VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100),
    lastname VARCHAR(100),
    phone VARCHAR(50)
); -- COMMENT='MAS DATOS DE USERS';

CREATE TABLE Institutions (
    institution_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    address VARCHAR(255),
    phone VARCHAR(50)
); 

CREATE TABLE Headquarters (
    headquarter_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    address VARCHAR(255)
);

CREATE TABLE Doctors (
    doctor_id INT AUTO_INCREMENT PRIMARY KEY,
    doctor_number VARCHAR(50) UNIQUE,
    user_fk INT NOT NULL,
    entry_date DATE
);

-- Tablas de Eventos
CREATE TABLE EventType (
    event_type_id INT AUTO_INCREMENT PRIMARY KEY,
    event_type_name VARCHAR(100) NOT NULL
);

CREATE TABLE Events (
    event_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    event_datetime DATETIME,
    location VARCHAR(255),
    max_participants INT,
    is_mandatory BOOLEAN,
    event_type_fk INT
);

-- Tablas de Inventario
CREATE TABLE ItemCategories (
    item_category_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

CREATE TABLE Items (
    item_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    is_traceable BOOLEAN,
    requires_maintenance BOOLEAN,
    maintenance_interval_days INT,
    item_category_fk INT NOT NULL
);

CREATE TABLE InventoryInstance (
    instance_id INT AUTO_INCREMENT PRIMARY KEY,
    item_fk INT NOT NULL,
    lot_number VARCHAR(100),
    serial_number VARCHAR(100) UNIQUE,
    expiration_date DATE,
    last_maintenance DATE,
    next_maintenance DATE,
    headquarter_fk INT NULL,
    institution_fk INT NULL,
    doctor_fk INT NULL,
    status VARCHAR(50)
);

CREATE TABLE ItemRequests (
    request_id INT AUTO_INCREMENT PRIMARY KEY,
    requester_doctor_fk INT NOT NULL,
    source_headquarter_fk INT NOT NULL,
    item_fk INT NOT NULL,
    quantity INT,
    request_date DATE,
    is_ready BOOLEAN
);

-- Tablas de Reportes y Emergencias
CREATE TABLE Reports (
    report_id INT AUTO_INCREMENT PRIMARY KEY,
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
    general_observations TEXT
);

CREATE TABLE Emergency (
    emergency_id INT AUTO_INCREMENT PRIMARY KEY,
    address VARCHAR(255),
    datetime DATETIME,
    report_fk INT UNIQUE,
    patient_name VARCHAR(100),
    patient_lastname VARCHAR(100),
    patient_age INT,
    patient_dni VARCHAR(50),
    patient_sex VARCHAR(50),
    patient_phone VARCHAR(50),
    call_reason TEXT,
    arrival_datetime DATETIME,
    end_service_datetime DATETIME
);

-- Tablas de detalle asociadas a Reportes
CREATE TABLE VitalSigns (
    vital_signs_id INT AUTO_INCREMENT PRIMARY KEY,
    report_fk INT NOT NULL,
    record_time TIME,
    pulse VARCHAR(50),
    ventilation VARCHAR(50),
    avpu_scale VARCHAR(50),
    glucose VARCHAR(50),
    temperature VARCHAR(50),
    skin_condition VARCHAR(100),
    pupil_condition VARCHAR(100)
);

CREATE TABLE Injuries (
    injuries_id INT AUTO_INCREMENT PRIMARY KEY,
    report_fk INT NOT NULL,
    injury_type VARCHAR(255),
    location VARCHAR(255),
    description TEXT
);

CREATE TABLE GlasgowComaScale (
    glasgow_id INT AUTO_INCREMENT PRIMARY KEY,
    report_fk INT NOT NULL,
    record_time TIME,
    eyes INT,
    verbal INT,
    motor INT,
    total_score INT
);

CREATE TABLE AppliedTreatments (
    treatment_id INT AUTO_INCREMENT PRIMARY KEY,
    report_fk INT NOT NULL,
    treatment_type VARCHAR(255),
    details TEXT
);

CREATE TABLE ApgarScores (
    apgar_id INT AUTO_INCREMENT PRIMARY KEY,
    report_fk INT NOT NULL,
    score_minute INT,
    appearance INT,
    pulse INT,
    grimace INT,
    activity INT,
    respiration INT,
    total_score INT
);

CREATE TABLE ConsumptionLogs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    instance_fk INT NOT NULL,
    doctor_fk INT NOT NULL,
    report_fk INT,
    consumption_date DATETIME,
    quantity_consumed INT
);

-- Tablas Intermedias (para relaciones Muchos a Muchos)
CREATE TABLE ResponsibleInstitution (
    user_fk INT NOT NULL,
    institution_fk INT NOT NULL,
    PRIMARY KEY (user_fk, institution_fk)
);

CREATE TABLE EventAttenders (
    user_fk INT NOT NULL,
    event_fk INT NOT NULL,
    PRIMARY KEY (user_fk, event_fk)
);

CREATE TABLE DoctorsXEmergency (
    doctor_fk INT NOT NULL,
    emergency_fk INT NOT NULL,
    PRIMARY KEY (doctor_fk, emergency_fk)
);


-- =================================================================
-- PARTE 2: DEFINICIÓN DE LLAVES FORÁNEAS (FOREIGN KEYS)
-- =================================================================

-- Relaciones de Headquarters, Doctors, ResponsibleInstitution
ALTER TABLE Doctors ADD CONSTRAINT fk_doctors_users FOREIGN KEY (user_fk) REFERENCES Users(user_id);
ALTER TABLE ResponsibleInstitution ADD CONSTRAINT fk_respinst_users FOREIGN KEY (user_fk) REFERENCES Users(user_id);
ALTER TABLE ResponsibleInstitution ADD CONSTRAINT fk_respinst_institutions FOREIGN KEY (institution_fk) REFERENCES Institutions(institution_id);

-- Relaciones de Eventos
ALTER TABLE Events ADD CONSTRAINT fk_events_eventtype FOREIGN KEY (event_type_fk) REFERENCES EventType(event_type_id);
ALTER TABLE EventAttenders ADD CONSTRAINT fk_eventattend_users FOREIGN KEY (user_fk) REFERENCES Users(user_id);
ALTER TABLE EventAttenders ADD CONSTRAINT fk_eventattend_events FOREIGN KEY (event_fk) REFERENCES Events(event_id);

-- Relaciones de Emergencias
ALTER TABLE Emergency ADD CONSTRAINT fk_emergency_reports FOREIGN KEY (report_fk) REFERENCES Reports(report_id);
ALTER TABLE DoctorsXEmergency ADD CONSTRAINT fk_docsemerg_doctors FOREIGN KEY (doctor_fk) REFERENCES Doctors(doctor_id);
ALTER TABLE DoctorsXEmergency ADD CONSTRAINT fk_docsemerg_emergency FOREIGN KEY (emergency_fk) REFERENCES Emergency(emergency_id);

-- Relaciones de detalles de Reportes
ALTER TABLE VitalSigns ADD CONSTRAINT fk_vitalsigns_reports FOREIGN KEY (report_fk) REFERENCES Reports(report_id);
ALTER TABLE Injuries ADD CONSTRAINT fk_injuries_reports FOREIGN KEY (report_fk) REFERENCES Reports(report_id);
ALTER TABLE GlasgowComaScale ADD CONSTRAINT fk_glasgow_reports FOREIGN KEY (report_fk) REFERENCES Reports(report_id);
ALTER TABLE AppliedTreatments ADD CONSTRAINT fk_treatments_reports FOREIGN KEY (report_fk) REFERENCES Reports(report_id);
ALTER TABLE ApgarScores ADD CONSTRAINT fk_apgar_reports FOREIGN KEY (report_fk) REFERENCES Reports(report_id);

-- Relaciones de Inventario y Consumo
ALTER TABLE Items ADD CONSTRAINT fk_items_itemcategories FOREIGN KEY (item_category_fk) REFERENCES ItemCategories(item_category_id);
ALTER TABLE InventoryInstance ADD CONSTRAINT fk_inventory_items FOREIGN KEY (item_fk) REFERENCES Items(item_id);
ALTER TABLE ItemRequests ADD CONSTRAINT fk_itemreq_doctors FOREIGN KEY (requester_doctor_fk) REFERENCES Doctors(doctor_id);
ALTER TABLE ItemRequests ADD CONSTRAINT fk_itemreq_headquarters FOREIGN KEY (source_headquarter_fk) REFERENCES Headquarters(headquarter_id);
ALTER TABLE ItemRequests ADD CONSTRAINT fk_itemreq_items FOREIGN KEY (item_fk) REFERENCES Items(item_id);
ALTER TABLE ConsumptionLogs ADD CONSTRAINT fk_consumption_inventory FOREIGN KEY (instance_fk) REFERENCES InventoryInstance(instance_id);
ALTER TABLE ConsumptionLogs ADD CONSTRAINT fk_consumption_doctors FOREIGN KEY (doctor_fk) REFERENCES Doctors(doctor_id);
ALTER TABLE ConsumptionLogs ADD CONSTRAINT fk_consumption_reports FOREIGN KEY (report_fk) REFERENCES Reports(report_id);

-- Relaciones de Inventario y su dueño
ALTER TABLE InventoryInstance ADD CONSTRAINT headquarter_fk FOREIGN KEY (headquarter_fk) REFERENCES Headquarters(headquarter_id);
ALTER TABLE InventoryInstance ADD CONSTRAINT institution_fk FOREIGN KEY (institution_fk) REFERENCES Institutions(institution_id);
ALTER TABLE InventoryInstance ADD CONSTRAINT doctor_fk FOREIGN KEY (doctor_fk) REFERENCES Doctors(doctor_id);

