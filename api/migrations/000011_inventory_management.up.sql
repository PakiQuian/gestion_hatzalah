-- ============================================================
-- Phase 1a: Per-item measurement modes and on-hand quantity
-- ============================================================

ALTER TABLE items
    ADD COLUMN tracking_mode VARCHAR(30) NOT NULL DEFAULT 'serialized_single',
    ADD COLUMN unit_of_measure VARCHAR(30) NOT NULL DEFAULT 'unit',
    ADD COLUMN pack_size DECIMAL(10,2) NULL,
    ADD COLUMN low_stock_threshold DECIMAL(10,2) NULL;

ALTER TABLE inventory_instances
    ADD COLUMN remaining_quantity DECIMAL(10,2) NULL;

-- Backfill remaining_quantity for existing rows: assume 1.00 (single-unit) by default.
UPDATE inventory_instances SET remaining_quantity = 1.00 WHERE remaining_quantity IS NULL;

-- ============================================================
-- Phase 1b: Multi-line refill orders
-- ============================================================

CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    requester_volunteer_fk BIGINT UNSIGNED NOT NULL,
    source_headquarter_fk BIGINT UNSIGNED NOT NULL,
    destination_volunteer_fk BIGINT UNSIGNED NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    requested_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    decided_at TIMESTAMP NULL,
    decided_by_user_fk BIGINT UNSIGNED NULL,
    decision_reason TEXT NULL,
    fulfilled_at TIMESTAMP NULL,
    fulfilled_by_user_fk BIGINT UNSIGNED NULL,
    notes TEXT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_orders_requester FOREIGN KEY (requester_volunteer_fk) REFERENCES volunteers(id) ON DELETE CASCADE,
    CONSTRAINT fk_orders_destination FOREIGN KEY (destination_volunteer_fk) REFERENCES volunteers(id) ON DELETE CASCADE,
    CONSTRAINT fk_orders_headquarter FOREIGN KEY (source_headquarter_fk) REFERENCES headquarters(id) ON DELETE RESTRICT,
    CONSTRAINT fk_orders_decided_by FOREIGN KEY (decided_by_user_fk) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_orders_fulfilled_by FOREIGN KEY (fulfilled_by_user_fk) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_requester ON orders(requester_volunteer_fk);
CREATE INDEX idx_orders_headquarter ON orders(source_headquarter_fk);

CREATE TABLE order_lines (
    id SERIAL PRIMARY KEY,
    order_fk BIGINT UNSIGNED NOT NULL,
    item_fk BIGINT UNSIGNED NOT NULL,
    requested_quantity DECIMAL(10,2) NOT NULL,
    unit_of_measure_snapshot VARCHAR(30) NOT NULL DEFAULT 'unit',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_orderlines_order FOREIGN KEY (order_fk) REFERENCES orders(id) ON DELETE CASCADE,
    CONSTRAINT fk_orderlines_item FOREIGN KEY (item_fk) REFERENCES items(id) ON DELETE RESTRICT
);

CREATE INDEX idx_orderlines_order ON order_lines(order_fk);
CREATE INDEX idx_orderlines_item ON order_lines(item_fk);

CREATE TABLE order_fulfillments (
    id SERIAL PRIMARY KEY,
    order_line_fk BIGINT UNSIGNED NOT NULL,
    inventory_instance_fk BIGINT UNSIGNED NOT NULL,
    quantity_transferred DECIMAL(10,2) NOT NULL,
    created_by_user_fk BIGINT UNSIGNED NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_fulfillments_orderline FOREIGN KEY (order_line_fk) REFERENCES order_lines(id) ON DELETE CASCADE,
    CONSTRAINT fk_fulfillments_instance FOREIGN KEY (inventory_instance_fk) REFERENCES inventory_instances(id) ON DELETE RESTRICT,
    CONSTRAINT fk_fulfillments_user FOREIGN KEY (created_by_user_fk) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX idx_fulfillments_orderline ON order_fulfillments(order_line_fk);
CREATE INDEX idx_fulfillments_instance ON order_fulfillments(inventory_instance_fk);

-- ============================================================
-- Phase 1c: Migrate existing item_requests into orders + lines
-- One order per existing item_request (single-line each).
-- ============================================================

INSERT INTO orders (
    id,
    requester_volunteer_fk,
    source_headquarter_fk,
    destination_volunteer_fk,
    status,
    requested_at,
    decided_at,
    fulfilled_at,
    created_at,
    updated_at
)
SELECT
    ir.id,
    ir.requester_volunteer_fk,
    ir.source_headquarter_fk,
    ir.requester_volunteer_fk,
    CASE WHEN ir.is_ready = TRUE THEN 'fulfilled' ELSE 'pending' END,
    COALESCE(CAST(ir.request_date AS DATETIME), ir.created_at),
    CASE WHEN ir.is_ready = TRUE THEN ir.updated_at ELSE NULL END,
    CASE WHEN ir.is_ready = TRUE THEN ir.updated_at ELSE NULL END,
    ir.created_at,
    ir.updated_at
FROM item_requests ir;

INSERT INTO order_lines (
    order_fk,
    item_fk,
    requested_quantity,
    unit_of_measure_snapshot,
    created_at,
    updated_at
)
SELECT
    ir.id,
    ir.item_fk,
    ir.quantity,
    'unit',
    ir.created_at,
    ir.updated_at
FROM item_requests ir;
