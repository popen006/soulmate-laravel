-- Add the missing product fields to the reservations table
ALTER TABLE reservations 
ADD COLUMN product_id INT NULL,
ADD COLUMN quantity INT NULL,
ADD COLUMN price DECIMAL(10,2) NULL,
ADD COLUMN subtotal DECIMAL(10,2) NULL;

-- Update the reservations table to populate these fields from reservation_details
UPDATE reservations r
JOIN (
    SELECT 
        rd.reservation_id,
        GROUP_CONCAT(rd.product_id) as product_ids,
        SUM(rd.quantity) as total_quantity,
        AVG(rd.price) as avg_price,
        SUM(rd.subtotal) as total_subtotal
    FROM reservation_details rd
    GROUP BY rd.reservation_id
) rd ON r.id = rd.reservation_id
SET 
    r.product_id = rd.product_ids,
    r.quantity = rd.total_quantity,
    r.price = rd.avg_price,
    r.subtotal = rd.total_subtotal;

-- Make the fields NOT NULL where appropriate
ALTER TABLE reservations 
CHANGE COLUMN product_id product_id VARCHAR(255) NOT NULL,
CHANGE COLUMN quantity quantity INT NOT NULL,
CHANGE COLUMN price price DECIMAL(10,2) NOT NULL,
CHANGE COLUMN subtotal subtotal DECIMAL(10,2) NOT NULL;