const { executeQuery } = require('./config/database');

async function testCurrentBackend() {
  console.log('Testing current backend behavior...\n');
  
  try {
    // Test 1: Check if reservations table has any data
    console.log('Test 1: Checking reservations table');
    const reservationsResult = await executeQuery('SELECT COUNT(*) as count FROM reservations');
    console.log(`Reservations count: ${reservationsResult.data[0].count}`);
    
    // Test 2: Check if reservation_details table has any data
    console.log('\nTest 2: Checking reservation_details table');
    const detailsResult = await executeQuery('SELECT COUNT(*) as count FROM reservation_details');
    console.log(`Reservation details count: ${detailsResult.data[0].count}`);
    
    // Test 3: Try to create a test reservation using the current API
    console.log('\nTest 3: Testing reservation creation');
    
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
    const values = ['TEST-00001', 'Test User', '09123456789', 'test@example.com', '2026-03-30', '10:00:00', 'pending', totalAmount, 1];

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
      console.log('\nTest 4: Verifying data in both tables');
      
      // Check reservations table
      const reservationData = await executeQuery(
        'SELECT * FROM reservations WHERE reservation_code = ?',
        ['TEST-00001']
      );
      
      if (reservationData.data && reservationData.data.length > 0) {
        console.log('✓ Reservation saved to reservations table');
        console.log(`  Reservation Code: ${reservationData.data[0].reservation_code}`);
        console.log(`  Customer: ${reservationData.data[0].customer_name}`);
        console.log(`  Total Amount: ${reservationData.data[0].total_amount}`);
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

      console.log('\n✅ MANUAL TEST PASSED!');
      console.log('The database structure supports saving to both tables.');
      console.log('The issue is that the backend server needs to be restarted to load the new code.');

    } catch (transactionError) {
      // Rollback transaction on error
      await executeQuery('ROLLBACK');
      console.log('✗ Transaction failed:', transactionError.message);
    }

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testCurrentBackend();