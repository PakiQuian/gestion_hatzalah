DROP TABLE IF EXISTS order_fulfillments;
DROP TABLE IF EXISTS order_lines;
DROP TABLE IF EXISTS orders;

ALTER TABLE inventory_instances
    DROP COLUMN remaining_quantity;

ALTER TABLE items
    DROP COLUMN low_stock_threshold,
    DROP COLUMN pack_size,
    DROP COLUMN unit_of_measure,
    DROP COLUMN tracking_mode;
