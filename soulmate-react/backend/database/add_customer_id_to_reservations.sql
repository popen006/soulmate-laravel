-- Add customer_id column to reservations table if it doesn't exist
-- Run this script in your MySQL database to enable customer linking for reservations

USE soulmate_korean_food_mart;

-- Check if customer_id column exists before adding
SET @dbname = DATABASE();
SET @tablename = 'reservations';
SET @columnname = 'customer_id';
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE
      (table_name = @tablename)
      AND (table_schema = @dbname)
      AND (column_name = @columnname)
  ) > 0,
  'SELECT 1',
  CONCAT('ALTER TABLE ', @tablename, ' ADD COLUMN ', @columnname, ' INT DEFAULT NULL AFTER remarks')
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- Verify the column was added
SELECT 
  COLUMN_NAME, 
  DATA_TYPE, 
  IS_NULLABLE, 
  COLUMN_DEFAULT
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'soulmate_korean_food_mart' 
  AND TABLE_NAME = 'reservations' 
  AND COLUMN_NAME = 'customer_id';