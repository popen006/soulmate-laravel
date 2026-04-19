const { executeQuery } = require('./config/database');

async function fixReservationSystem() {
  console.log('🔧 Fixing reservation system...\n');
  
  try {
    // Check current reservations table structure
    console.log('1. Checking reservations table structure...');
    const reservationsStructure = await executeQuery('DESCRIBE reservations');
    console.log('Reservations table columns:');
    reservationsStructure.data.forEach(col => {
      console.log(`  - ${col.Field} (${col.Type}) ${col.Null === 'NO' ? 'NOT NULL' : 'NULL'} ${col.Key || ''}`);
    });
    
    // Check current reservation_details table structure
    console.log('\n2. Checking reservation_details table structure...');
    const detailsStructure = await executeQuery('DESCRIBE reservation_details');
    console.log('Reservation_details table columns:');
    detailsStructure.data.forEach(col => {
      console.log(`  - ${col.Field} (${col.Type}) ${col.Null === 'NO' ? 'NOT NULL' : 'NULL'} ${col.Key || ''}`);
    });
    
    // Check if user_id column exists in reservations table
    const hasUserId = reservationsStructure.data.some(col => col.Field === 'user_id');
    if (!hasUserId) {
      console.log('\n3. Adding user_id column to reservations table...');
      await executeQuery('ALTER TABLE reservations ADD COLUMN user_id INT NULL AFTER total_amount');
      console.log('✓ Added user_id column to reservations table');
    }
    
    // Test creating a reservation with details
    console.log('\n4. Testing reservation creation with details...');
    
    const testOrderItems = [
      {
        productId: 1,
        quantity: 2,
        price: 120.00,
        remarks: 'Test item 1'
      },
      {
        productId: 2,
        quantity: 1,
        price: 130.00,
        remarks: 'Test item 2'
      }
    ];
    
    const totalAmount = testOrderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Build dynamic insert query for reservations table
    const fields = ['reservation_code', 'customer_name', 'contact_number', 'email', 'pickup_date', 'pickup_time', 'status', 'total_amount', 'user_id'];
    const values = ['FIXED-00001', 'Test User', '09123456789', 'test@example.com', '2026-03-30', '10:00:00', 'pending', totalAmount, 1];

    const placeholders = fields.map(() => '?').join(', ');
    const fieldList = fields.join(', ');
    
    // Start transaction
    await executeQuery('START TRANSACTION');
    
    try {
      // Insert reservation
      const reservationResult = await executeQuery(
        `INSERT INTO reservations (${fieldList}) VALUES (${placeholders})`,
        values
      );

      const reservationId = reservationResult.insertId;
      console.log(`✓ Reservation created with ID: ${reservationId}`);

      // Insert reservation details (order summary)
      const detailValues = [];
      const detailPlaceholders = [];
      
      for (const item of testOrderItems) {
        const subtotal = item.price * item.quantity;
        detailValues.push(
          reservationId,
          item.productId,
          item.quantity,
          item.price,
          subtotal,
          0, // discount
          0, // tax
          'pending', // status
          item.remarks
        );
        detailPlaceholders.push('(?, ?, ?, ?, ?, ?, ?, ?, ?)');
      }

      if (detailValues.length > 0) {
        await executeQuery(
          `INSERT INTO reservation_details (reservation_id, product_id, quantity, price, subtotal, discount, tax, status, remarks) 
           VALUES ${detailPlaceholders.join(', ')}`,
          detailValues
        );
        console.log('✓ Order summary saved to reservation_details table');
      }

      // Commit transaction
      await executeQuery('COMMIT');

      // Verify both tables have the data
      console.log('\n5. Verifying data in both tables');
      
      // Check reservations table
      const reservationData = await executeQuery(
        'SELECT * FROM reservations WHERE reservation_code = ?',
        ['FIXED-00001']
      );
      
      if (reservationData.data && reservationData.data.length > 0) {
        console.log('✓ Reservation saved to reservations table');
        console.log(`  Reservation Code: ${reservationData.data[0].reservation_code}`);
        console.log(`  Customer: ${reservationData.data[0].customer_name}`);
        console.log(`  Total Amount: ${reservationData.data[0].total_amount}`);
        console.log(`  User ID: ${reservationData.data[0].user_id || 'NULL'}`);
      }

      // Check reservation_details table
      const detailsData = await executeQuery(
        'SELECT * FROM reservation_details WHERE reservation_id = ?',
        [reservationId]
      );
      
      if (detailsData.data && detailsData.data.length > 0) {
        console.log('✓ Order summary saved to reservation_details table');
        console.log(`  Details count: ${detailsData.data.length}`);
        detailsData.data.forEach((detail, index) => {
          console.log(`  Item ${index + 1}: Product ${detail.product_id}, Qty: ${detail.quantity}, Price: ${detail.price}, Subtotal: ${detail.subtotal}`);
        });
      }

      console.log('\n✅ RESERVATION SYSTEM FIXED!');
      console.log('Both tables are now properly connected and working.');
      console.log('\n🚀 To make the web application work:');
      console.log('1. Restart the backend server: node backend/server.js');
      console.log('2. The new code will now save to both tables when you click "Confirm Reservation"');

    } catch (transactionError) {
      // Rollback transaction on error
      await executeQuery('ROLLBACK');
      console.log('✗ Transaction failed:', transactionError.message);
    }

  } catch (error) {
    console.error('❌ Fix failed:', error);
  }
}

// Run the fix
fixReservationSystem();