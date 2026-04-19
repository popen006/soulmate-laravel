-- Normalize Reservation System
-- This script ensures proper separation of concerns between reservations and reservation_details tables

-- First, ensure the reservations table has the correct structure
ALTER TABLE reservations 
ADD COLUMN IF NOT EXISTS user_id INT NULL,
ADD COLUMN IF NOT EXISTS customer_id INT NULL,
ADD COLUMN IF NOT EXISTS reservation_code VARCHAR(50) UNIQUE NOT NULL,
ADD COLUMN IF NOT EXISTS customer_name VARCHAR(255) NOT NULL,
ADD COLUMN IF NOT EXISTS contact_number VARCHAR(20) NOT NULL,
ADD COLUMN IF NOT EXISTS email VARCHAR(255) NULL,
ADD COLUMN IF NOT EXISTS pickup_date DATE NOT NULL,
ADD COLUMN IF NOT EXISTS pickup_time TIME NOT NULL,
ADD COLUMN IF NOT EXISTS status ENUM('pending','confirmed','completed','cancelled') DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS total_amount DECIMAL(10,2) NOT NULL,
ADD COLUMN IF NOT EXISTS payment_status ENUM('paid','unpaid') DEFAULT 'unpaid',
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS remarks TEXT NULL;

-- Ensure the reservation_details table has the correct structure
CREATE TABLE IF NOT EXISTS reservation_details (
    detail_id INT AUTO_INCREMENT PRIMARY KEY,
    reservation_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    discount DECIMAL(10,2) DEFAULT 0.00,
    tax DECIMAL(10,2) DEFAULT 0.00,
    status VARCHAR(50) DEFAULT 'pending',
    remarks TEXT DEFAULT NULL,
    FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE CASCADE,
    INDEX idx_reservation_id (reservation_id),
    INDEX idx_product_id (product_id)
);

-- Add foreign key constraint if it doesn't exist
ALTER TABLE reservation_details 
ADD CONSTRAINT fk_reservation_details_reservation 
FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE CASCADE;

-- Create a view to easily see reservation with details
CREATE OR REPLACE VIEW reservation_with_details AS
SELECT 
    r.id as reservation_id,
    r.reservation_code,
    r.user_id,
    r.customer_id,
    r.customer_name,
    r.contact_number,
    r.email,
    r.pickup_date,
    r.pickup_time,
    r.status as reservation_status,
    r.total_amount,
    r.payment_status,
    r.created_at,
    r.remarks as reservation_remarks,
    rd.detail_id,
    rd.product_id,
    rd.quantity,
    rd.price,
    rd.subtotal,
    rd.discount,
    rd.tax,
    rd.status as detail_status,
    rd.remarks as detail_remarks
FROM reservations r
LEFT JOIN reservation_details rd ON r.id = rd.reservation_id;

-- Create a stored procedure to create a reservation with details
DELIMITER //
CREATE PROCEDURE CreateReservationWithDetails(
    IN p_user_id INT,
    IN p_customer_id INT,
    IN p_customer_name VARCHAR(255),
    IN p_contact_number VARCHAR(20),
    IN p_email VARCHAR(255),
    IN p_pickup_date DATE,
    IN p_pickup_time TIME,
    IN p_status VARCHAR(50),
    IN p_total_amount DECIMAL(10,2),
    IN p_payment_status VARCHAR(50),
    IN p_remarks TEXT,
    IN p_product_ids TEXT,
    IN p_quantities TEXT,
    IN p_prices TEXT,
    OUT p_reservation_id INT,
    OUT p_reservation_code VARCHAR(50),
    OUT p_success BOOLEAN,
    OUT p_message TEXT
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SET p_success = FALSE;
        SET p_message = 'Transaction failed due to database error';
        SET p_reservation_id = NULL;
        SET p_reservation_code = NULL;
    END;

    DECLARE EXIT HANDLER FOR SQLWARNING
    BEGIN
        ROLLBACK;
        SET p_success = FALSE;
        SET p_message = 'Transaction failed due to warning';
        SET p_reservation_id = NULL;
        SET p_reservation_code = NULL;
    END;

    START TRANSACTION;
    
    -- Generate reservation code
    SET p_reservation_code = CONCAT('RES-', LPAD(
        (SELECT IFNULL(MAX(CAST(SUBSTRING(reservation_code, 5) AS UNSIGNED)), 0) + 1 
         FROM reservations), 5, '0'
    ));
    
    -- Insert reservation
    INSERT INTO reservations (
        user_id, customer_id, reservation_code, customer_name, contact_number, 
        email, pickup_date, pickup_time, status, total_amount, payment_status, remarks
    ) VALUES (
        p_user_id, p_customer_id, p_reservation_code, p_customer_name, p_contact_number,
        p_email, p_pickup_date, p_pickup_time, p_status, p_total_amount, p_payment_status, p_remarks
    );
    
    SET p_reservation_id = LAST_INSERT_ID();
    
    -- Insert reservation details if provided
    IF p_product_ids IS NOT NULL AND p_quantities IS NOT NULL AND p_prices IS NOT NULL THEN
        -- This is a simplified version - in production, you'd want to parse the comma-separated values
        -- and insert them properly. For now, we'll handle this in the application layer.
        SET p_message = 'Reservation created successfully. Details need to be inserted separately.';
    ELSE
        SET p_message = 'Reservation created successfully.';
    END IF;
    
    COMMIT;
    SET p_success = TRUE;
END //
DELIMITER ;

-- Create a function to calculate reservation total
DELIMITER //
CREATE FUNCTION CalculateReservationTotal(p_reservation_id INT) 
RETURNS DECIMAL(10,2)
READS SQL DATA
DETERMINISTIC
BEGIN
    DECLARE v_total DECIMAL(10,2) DEFAULT 0;
    
    SELECT COALESCE(SUM(subtotal), 0) INTO v_total
    FROM reservation_details 
    WHERE reservation_id = p_reservation_id;
    
    RETURN v_total;
END //
DELIMITER ;

-- Create a trigger to update reservation total when details are modified
DELIMITER //
CREATE TRIGGER update_reservation_total_after_detail_insert
AFTER INSERT ON reservation_details
FOR EACH ROW
BEGIN
    UPDATE reservations 
    SET total_amount = CalculateReservationTotal(NEW.reservation_id)
    WHERE id = NEW.reservation_id;
END //
DELIMITER ;

DELIMITER //
CREATE TRIGGER update_reservation_total_after_detail_update
AFTER UPDATE ON reservation_details
FOR EACH ROW
BEGIN
    UPDATE reservations 
    SET total_amount = CalculateReservationTotal(NEW.reservation_id)
    WHERE id = NEW.reservation_id;
END //
DELIMITER ;

DELIMITER //
CREATE TRIGGER update_reservation_total_after_detail_delete
AFTER DELETE ON reservation_details
FOR EACH ROW
BEGIN
    UPDATE reservations 
    SET total_amount = CalculateReservationTotal(OLD.reservation_id)
    WHERE id = OLD.reservation_id;
END //
DELIMITER ;

-- Create indexes for better performance
CREATE INDEX idx_reservations_customer_id ON reservations(customer_id);
CREATE INDEX idx_reservations_user_id ON reservations(user_id);
CREATE INDEX idx_reservations_status ON reservations(status);
CREATE INDEX idx_reservations_date ON reservations(pickup_date);
CREATE INDEX idx_reservation_details_reservation_id ON reservation_details(reservation_id);
CREATE INDEX idx_reservation_details_product_id ON reservation_details(product_id);

-- Insert sample data for testing
INSERT INTO reservations (
    user_id, customer_id, reservation_code, customer_name, contact_number, 
    email, pickup_date, pickup_time, status, total_amount, payment_status, remarks
) VALUES (
    1, 1, 'RES-00001', 'Juan Dela Cruz', '09171234567',
    'juan@example.com', '2024-03-26', '10:00:00', 'pending', 0.00, 'unpaid', 'Test reservation'
);

-- Insert sample reservation details
INSERT INTO reservation_details (
    reservation_id, product_id, quantity, price, subtotal, discount, tax, status, remarks
) VALUES 
(1, 1, 2, 120.00, 240.00, 0.00, 0.00, 'pending', 'Test item 1'),
(1, 2, 1, 130.00, 130.00, 0.00, 0.00, 'pending', 'Test item 2');

-- Update the reservation total
UPDATE reservations SET total_amount = CalculateReservationTotal(1) WHERE id = 1;

-- Verify the setup
SELECT 'Reservation System Normalization Complete' as status;
SELECT * FROM reservation_with_details WHERE reservation_id = 1;