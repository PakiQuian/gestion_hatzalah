-- Drop existing foreign key constraints for report-related tables
ALTER TABLE vital_signs DROP FOREIGN KEY fk_vitalsigns_reports;
ALTER TABLE injuries DROP FOREIGN KEY fk_injuries_reports;
ALTER TABLE glasgow_coma_scales DROP FOREIGN KEY fk_glasgow_reports;
ALTER TABLE applied_treatments DROP FOREIGN KEY fk_treatments_reports;
ALTER TABLE apgar_scores DROP FOREIGN KEY fk_apgar_reports;
ALTER TABLE consumption_logs DROP FOREIGN KEY fk_consumption_reports;

-- Re-add foreign key constraints with CASCADE DELETE
ALTER TABLE vital_signs 
    ADD CONSTRAINT fk_vitalsigns_reports 
    FOREIGN KEY (report_fk) REFERENCES reports(id) 
    ON DELETE CASCADE;

ALTER TABLE injuries 
    ADD CONSTRAINT fk_injuries_reports 
    FOREIGN KEY (report_fk) REFERENCES reports(id) 
    ON DELETE CASCADE;

ALTER TABLE glasgow_coma_scales 
    ADD CONSTRAINT fk_glasgow_reports 
    FOREIGN KEY (report_fk) REFERENCES reports(id) 
    ON DELETE CASCADE;

ALTER TABLE applied_treatments 
    ADD CONSTRAINT fk_treatments_reports 
    FOREIGN KEY (report_fk) REFERENCES reports(id) 
    ON DELETE CASCADE;

ALTER TABLE apgar_scores 
    ADD CONSTRAINT fk_apgar_reports 
    FOREIGN KEY (report_fk) REFERENCES reports(id) 
    ON DELETE CASCADE;

ALTER TABLE consumption_logs 
    ADD CONSTRAINT fk_consumption_reports 
    FOREIGN KEY (report_fk) REFERENCES reports(id) 
    ON DELETE SET NULL;

-- Drop and re-add emergency report_fk constraint with SET NULL
ALTER TABLE emergencies DROP FOREIGN KEY fk_emergency_reports;
ALTER TABLE emergencies 
    ADD CONSTRAINT fk_emergency_reports 
    FOREIGN KEY (report_fk) REFERENCES reports(id) 
    ON DELETE SET NULL;

-- Add CASCADE DELETE for other relationships that should cascade
-- Volunteers X Emergencies should cascade when emergency or volunteer is deleted
ALTER TABLE volunteers_x_emergencies DROP FOREIGN KEY fk_volsemerg_volunteers;
ALTER TABLE volunteers_x_emergencies DROP FOREIGN KEY fk_volsemerg_emergency;

ALTER TABLE volunteers_x_emergencies 
    ADD CONSTRAINT fk_volsemerg_volunteers 
    FOREIGN KEY (volunteer_fk) REFERENCES volunteers(id) 
    ON DELETE CASCADE;

ALTER TABLE volunteers_x_emergencies 
    ADD CONSTRAINT fk_volsemerg_emergency 
    FOREIGN KEY (emergency_fk) REFERENCES emergencies(id) 
    ON DELETE CASCADE;

-- Event attenders should cascade when user or event is deleted
ALTER TABLE event_attenders DROP FOREIGN KEY fk_eventattend_users;
ALTER TABLE event_attenders DROP FOREIGN KEY fk_eventattend_events;

ALTER TABLE event_attenders 
    ADD CONSTRAINT fk_eventattend_users 
    FOREIGN KEY (user_fk) REFERENCES users(id) 
    ON DELETE CASCADE;

ALTER TABLE event_attenders 
    ADD CONSTRAINT fk_eventattend_events 
    FOREIGN KEY (event_fk) REFERENCES events(id) 
    ON DELETE CASCADE;

-- Responsible institutions should cascade when user or institution is deleted
ALTER TABLE responsible_institutions DROP FOREIGN KEY fk_respinst_users;
ALTER TABLE responsible_institutions DROP FOREIGN KEY fk_respinst_institutions;

ALTER TABLE responsible_institutions 
    ADD CONSTRAINT fk_respinst_users 
    FOREIGN KEY (user_fk) REFERENCES users(id) 
    ON DELETE CASCADE;

ALTER TABLE responsible_institutions 
    ADD CONSTRAINT fk_respinst_institutions 
    FOREIGN KEY (institution_fk) REFERENCES institutions(id) 
    ON DELETE CASCADE;

-- Volunteers should cascade when user is deleted
ALTER TABLE volunteers DROP FOREIGN KEY fk_volunteers_users;

ALTER TABLE volunteers 
    ADD CONSTRAINT fk_volunteers_users 
    FOREIGN KEY (user_fk) REFERENCES users(id) 
    ON DELETE CASCADE;

-- Inventory instances should SET NULL when headquarter/institution/volunteer is deleted
ALTER TABLE inventory_instances DROP FOREIGN KEY fk_inventory_headquarters;
ALTER TABLE inventory_instances DROP FOREIGN KEY fk_inventory_institutions;
ALTER TABLE inventory_instances DROP FOREIGN KEY fk_inventory_volunteers;

ALTER TABLE inventory_instances 
    ADD CONSTRAINT fk_inventory_headquarters 
    FOREIGN KEY (headquarter_fk) REFERENCES headquarters(id) 
    ON DELETE SET NULL;

ALTER TABLE inventory_instances 
    ADD CONSTRAINT fk_inventory_institutions 
    FOREIGN KEY (institution_fk) REFERENCES institutions(id) 
    ON DELETE SET NULL;

ALTER TABLE inventory_instances 
    ADD CONSTRAINT fk_inventory_volunteers 
    FOREIGN KEY (volunteer_fk) REFERENCES volunteers(id) 
    ON DELETE SET NULL;

-- Inventory instances should CASCADE when item is deleted
ALTER TABLE inventory_instances DROP FOREIGN KEY fk_inventory_items;

ALTER TABLE inventory_instances 
    ADD CONSTRAINT fk_inventory_items 
    FOREIGN KEY (item_fk) REFERENCES items(id) 
    ON DELETE CASCADE;

-- Consumption logs should CASCADE when instance or volunteer is deleted
ALTER TABLE consumption_logs DROP FOREIGN KEY fk_consumption_inventory;
ALTER TABLE consumption_logs DROP FOREIGN KEY fk_consumption_volunteers;

ALTER TABLE consumption_logs 
    ADD CONSTRAINT fk_consumption_inventory 
    FOREIGN KEY (instance_fk) REFERENCES inventory_instances(id) 
    ON DELETE CASCADE;

ALTER TABLE consumption_logs 
    ADD CONSTRAINT fk_consumption_volunteers 
    FOREIGN KEY (volunteer_fk) REFERENCES volunteers(id) 
    ON DELETE CASCADE;

-- Item requests should CASCADE when volunteer is deleted, SET NULL for items/headquarters
ALTER TABLE item_requests DROP FOREIGN KEY fk_itemreq_volunteers;
ALTER TABLE item_requests DROP FOREIGN KEY fk_itemreq_headquarters;
ALTER TABLE item_requests DROP FOREIGN KEY fk_itemreq_items;

ALTER TABLE item_requests 
    ADD CONSTRAINT fk_itemreq_volunteers 
    FOREIGN KEY (requester_volunteer_fk) REFERENCES volunteers(id) 
    ON DELETE CASCADE;

ALTER TABLE item_requests 
    ADD CONSTRAINT fk_itemreq_headquarters 
    FOREIGN KEY (source_headquarter_fk) REFERENCES headquarters(id) 
    ON DELETE RESTRICT;

ALTER TABLE item_requests 
    ADD CONSTRAINT fk_itemreq_items 
    FOREIGN KEY (item_fk) REFERENCES items(id) 
    ON DELETE RESTRICT;

-- Items should CASCADE when category is deleted
ALTER TABLE items DROP FOREIGN KEY fk_items_itemcategories;

ALTER TABLE items 
    ADD CONSTRAINT fk_items_itemcategories 
    FOREIGN KEY (item_category_fk) REFERENCES item_categories(id) 
    ON DELETE CASCADE;

-- Events should SET NULL when institution/headquarter is deleted, RESTRICT when event_type is deleted
ALTER TABLE events DROP FOREIGN KEY fk_events_eventtype;
ALTER TABLE events DROP FOREIGN KEY fk_events_institutions;
ALTER TABLE events DROP FOREIGN KEY fk_events_headquarters;

ALTER TABLE events 
    ADD CONSTRAINT fk_events_eventtype 
    FOREIGN KEY (event_type_fk) REFERENCES event_types(id) 
    ON DELETE RESTRICT;

ALTER TABLE events 
    ADD CONSTRAINT fk_events_institutions 
    FOREIGN KEY (institution_location_fk) REFERENCES institutions(id) 
    ON DELETE SET NULL;

ALTER TABLE events 
    ADD CONSTRAINT fk_events_headquarters 
    FOREIGN KEY (headquarter_location_fk) REFERENCES headquarters(id) 
    ON DELETE SET NULL;
