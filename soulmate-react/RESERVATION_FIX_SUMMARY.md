# Schedule Pickup Modal - Database Integration Fix

## Problem
The SchedulePickupModal form was not properly saving data to the reservations table in the database. The backend was attempting to insert product fields (`product_id`, `quantity`, `price`, `subtotal`) directly into the `reservations` table, but those columns didn't exist there.

## Solution

### 1. Database Schema Update

The `reservations` table needs additional columns to store product summary information. Run the provided SQL script to add these columns:

**File:** `soulmate-react/backend/database/add_product_fields_to_reservations.sql`

This script adds the following columns to the `reservations` table:
- `customer_id` (INT) - Links reservation to customer account
- `product_id` (VARCHAR(255)) - Stores comma-separated product IDs from the products table
- `quantity` (INT) - Total quantity of all reserved items
- `price` (DECIMAL) - Average price per item
- `subtotal` (DECIMAL) - Total subtotal of all items

**To run the script:**
1. Open your MySQL client (phpMyAdmin, MySQL Workbench, or command line)
2. Select the `soulmate_korean_food_mart` database
3. Run the SQL script content

**Manual SQL commands:**
```sql
ALTER TABLE reservations ADD COLUMN customer_id INT DEFAULT NULL AFTER remarks;
ALTER TABLE reservations ADD COLUMN product_id VARCHAR(255) DEFAULT NULL AFTER customer_id;
ALTER TABLE reservations ADD COLUMN quantity INT DEFAULT 0 AFTER product_id;
ALTER TABLE reservations ADD COLUMN price DECIMAL(10,2) DEFAULT 0.00 AFTER quantity;
ALTER TABLE reservations ADD COLUMN subtotal DECIMAL(10,2) DEFAULT 0.00 AFTER price;
```

### 2. Backend Route Fix (`soulmate-react/backend/routes/reservations.js`)

The following changes were made:

1. **Added product summary calculation**: Before inserting, the route now calculates:
   - `productIds` - Comma-separated list of product IDs from the products table
   - `totalQuantity` - Sum of all item quantities
   - `totalSubtotal` - Sum of (price × quantity) for all items
   - `avgPrice` - Average price per item (subtotal ÷ quantity)

2. **Added time format conversion**: The pickup time from the form comes in 12-hour format (e.g., "9:00 AM"), but the database expects 24-hour format (e.g., "09:00:00"). Added conversion logic to handle this.

3. **Proper transaction handling**: The route now correctly:
   - Inserts the main reservation record into `reservations` table (including product summary fields)
   - Gets the generated reservation ID
   - Inserts all order items into `reservation_details` table with the correct reservation_id

## Data Flow

When a user submits the Schedule Pickup form:

### Frontend (`SchedulePickupModal.jsx`):
- Collects form data (pickup date, time, contact info, order items)
- Sends POST request to `/api/reservations` with payload:
  ```json
  {
    "pickupDate": "2026-04-01",
    "pickupTime": "2:00 PM",
    "contactNumber": "09171234567",
    "specialInstructions": "Call upon arrival",
    "customerId": 1,
    "userName": "Juan Dela Cruz",
    "userEmail": "juan@example.com",
    "orderItems": [
      {
        "productId": 1,
        "quantity": 2,
        "price": 120.00,
        "remarks": null
      }
    ],
    "totalAmount": 240.00,
    "status": "pending"
  }
  ```

### Backend (`routes/reservations.js`):
1. Validates required fields
2. Generates unique reservation code (e.g., RES-00001)
3. Converts pickup time to 24-hour format
4. Calculates product summary (product_ids, total quantity, average price, subtotal)
5. Begins database transaction
6. **Inserts into `reservations` table:**
   - `reservation_code` - Generated code
   - `customer_name` - User's name
   - `contact_number` - Phone number
   - `email` - Email address
   - `pickup_date` - Selected pickup date
   - `pickup_time` - Selected pickup time (24-hour format)
   - `status` - Reservation status (pending)
   - `total_amount` - Total order amount
   - `product_id` - Comma-separated product IDs (e.g., "1,3,7")
   - `quantity` - Total quantity of all items
   - `price` - Average price per item
   - `subtotal` - Total subtotal
   - `remarks` - Special instructions (optional)
   - `customer_id` - Link to customer account (optional)
7. Gets the generated reservation ID
8. **Inserts into `reservation_details` table** for each order item:
   - `reservation_id` - Link to parent reservation
   - `product_id` - Product ID from products table
   - `quantity` - Quantity for this specific item
   - `price` - Price per unit (same as in products table)
   - `subtotal` - Line total (price × quantity)
   - `discount` - 0
   - `tax` - 0
   - `status` - pending
   - `remarks` - Item-specific notes
9. Commits transaction
10. Returns success response with reservation code

## Testing

To test the reservation system:

1. **First, run the database migration:**
   ```sql
   -- Run the SQL script at:
   -- soulmate-react/backend/database/add_product_fields_to_reservations.sql
   ```

2. **Start the backend server:**
   ```bash
   cd soulmate-react/backend
   npm start
   ```

3. **Start the frontend:**
   ```bash
   cd soulmate-react
   npm run dev
   ```

4. **Test the flow:**
   - Add items to cart
   - Go to cart and proceed to schedule pickup
   - Fill in the form and submit
   - Check browser console for any errors
   - Verify data in database:
     ```sql
     -- Check reservations table
     SELECT id, reservation_code, customer_name, product_id, quantity, price, subtotal, total_amount, pickup_date, pickup_time 
     FROM reservations ORDER BY created_at DESC LIMIT 5;
     
     -- Check reservation_details table
     SELECT rd.*, p.product_name 
     FROM reservation_details rd 
     LEFT JOIN products p ON rd.product_id = p.product_id 
     ORDER BY rd.detail_id DESC LIMIT 10;
     ```

## API Endpoint

**POST /api/reservations**

Request body:
```json
{
  "pickupDate": "2026-04-01",
  "pickupTime": "2:00 PM",
  "contactNumber": "09171234567",
  "specialInstructions": "Call upon arrival",
  "customerId": 1,
  "userName": "Juan Dela Cruz",
  "userEmail": "juan@example.com",
  "orderItems": [
    {
      "productId": 1,
      "quantity": 2,
      "price": 120.00,
      "remarks": null
    }
  ],
  "totalAmount": 240.00,
  "status": "pending"
}
```

Response:
```json
{
  "success": true,
  "message": "Reservation created successfully",
  "id": 1,
  "reservationCode": "RES-00001",
  "data": {
    "id": 1,
    "reservation_code": "RES-00001",
    "customer_name": "Juan Dela Cruz",
    "contact_number": "09171234567",
    "email": "juan@example.com",
    "pickup_date": "2026-04-01",
    "pickup_time": "2:00 PM",
    "status": "pending",
    "total_amount": 240.00,
    "customer_id": 1,
    "remarks": "Call upon arrival"
  }
}
```

## Files Modified/Created

1. **Modified:** `soulmate-react/backend/routes/reservations.js`
   - Added product summary calculation
   - Added time format conversion
   - Updated INSERT query to include product_id, quantity, price, subtotal

2. **Created:** `soulmate-react/backend/database/add_product_fields_to_reservations.sql`
   - SQL script to add required columns to reservations table

3. **Updated:** `soulmate-react/RESERVATION_FIX_SUMMARY.md`
   - This documentation file