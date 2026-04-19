-- Add user_id field to reservations table
ALTER TABLE reservations ADD COLUMN user_id INT NULL AFTER email;

-- Add foreign key constraint
ALTER TABLE reservations ADD CONSTRAINT fk_reservations_user_id 
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;

-- Create index for better performance
CREATE INDEX idx_reservations_user_id ON reservations(user_id);

-- Update existing reservations to have user_id if we can match by email
UPDATE reservations r 
JOIN users u ON r.email = u.email 
SET r.user_id = u.id 
WHERE r.user_id IS NULL;

-- Add created_at index for better query performance
CREATE INDEX idx_reservations_created_at ON reservations(created_at);

-- Add reservation_code index for uniqueness
CREATE UNIQUE INDEX idx_reservations_code ON reservations(reservation_code);