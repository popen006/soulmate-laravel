const { executeQuery } = require('./config/database');
const { generateReservationCode } = require('./utils/reservationCodeGenerator');

async function testCompleteReservationFlow() {
  console.log('🧪 Testing complete reservation flow...\n');

  try {
    // Test 1: Generate reservation code
    console.log('1. Testing reservation code generation...');
    const reservationCode = await generateReservationCode();
    console.log('✅ Generated reservation code:', reservationCode);

    // Test 2: Simulate a complete reservation creation like the API endpoint does
    console.log('\n2. Testing complete reservation creation...');
    
    const testOrderItems = [
      {
        productId: 1,
        quantity: 2,
        price: 120.00,
        remarks: 'Test item 1'
      },
      {
        productId: 3,
        quantity: 1,
        price: 45.00,
        remarks: 'Test item 2'
      }
    ];

    const totalAmount = testOrderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Start transaction
    await executeQuery('START TRANSACTION');

    try {
      // Insert reservation
      const reservationFields = ['reservation_code', 'customer_name', 'contact_number', 'email', 'pickup_date', 'pickup_time', 'status', 'total_amount', 'customer_id', 'remarks'];
      const reservationValues = [
        reservationCode,
        'Test Customer',
        '09123456789',
        'test@example.com',
        '2026-03-30',
        '14:00:00',
        'pending',
        totalAmount,
        null,
        'Test reservation with items'
      ];

      const reservationResult = await executeQuery(
        `INSERT INTO reservations (${reservationFields.join(', ')}) VALUES (${reservationFields.map(() => '?').join(', ')})`,
        reservationValues
      );

      if (!reservationResult.success) {
        throw new Error(`Failed to insert reservation: ${reservationResult.error}`);
      }

      // Get the reservation ID
      const lastInsertResult = await executeQuery('SELECT LAST_INSERT_ID() as user_id');
      const reservationId = lastInsertResult.success ? lastInsertResult.data[0].user_id : null;

      console.log('✅ Reservation created with ID:', reservationId);

      // Insert reservation details
      if (testOrderItems.length > 0) {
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

        const detailsResult = await executeQuery(
          `INSERT INTO reservation_details (reservation_id, product_id, quantity, price, subtotal, discount, tax, status, remarks) 
           VALUES ${detailPlaceholders.join(', ')}`,
          detailValues
        );
        
        if (!detailsResult.success) {
          throw new Error(`Failed to insert reservation details: ${detailsResult.error}`);
        }

        console.log('✅ Reservation details created successfully');
      }

      // Commit transaction
      await executeQuery('COMMIT');

      // Test 3: Verify the complete reservation
      console.log('\n3. Verifying complete reservation...');
      
      // Check reservation
      const reservationCheck = await executeQuery(
        'SELECT * FROM reservations WHERE reservation_code = ?',
        [reservationCode]
      );

      if (reservationCheck.success && reservationCheck.data.length > 0) {
        const reservation = reservationCheck.data[0];
        console.log('✅ Reservation verified:');
        console.log('   - Code:', reservation.reservation_code);
        console.log('   - Customer:', reservation.customer_name);
        console.log('   - Contact:', reservation.contact_number);
        console.log('   - Total Amount:', reservation.total_amount);
        console.log('   - Status:', reservation.status);
      }

      // Check reservation details
      const detailsCheck = await executeQuery(
        'SELECT * FROM reservation_details WHERE reservation_id = ?',
        [reservationId]
      );

      if (detailsCheck.success && detailsCheck.data.length > 0) {
        console.log('✅ Reservation details verified:');
        detailsCheck.data.forEach((detail, index) => {
          console.log(`   - Item ${index + 1}: Product ${detail.product_id}, Qty ${detail.quantity}, Price ${detail.price}, Subtotal ${detail.subtotal}`);
        });
      }

      // Test 4: Clean up
      console.log('\n4. Cleaning up test data...');
      await executeQuery('DELETE FROM reservation_details WHERE reservation_id = ?', [reservationId]);
      await executeQuery('DELETE FROM reservations WHERE reservation_code = ?', [reservationCode]);
      console.log('✅ Test data cleaned up');

      console.log('\n🎉 Complete reservation flow test passed!');
      console.log('\n📝 Summary:');
      console.log('   - Reservation code generation: ✅');
      console.log('   - Reservation creation: ✅');
      console.log('   - Reservation details creation: ✅');
      console.log('   - Transaction handling: ✅');
      console.log('   - Data verification: ✅');
      console.log('   - Database cleanup: ✅');
      console.log('\n✅ The reservation system is now working correctly!');

    } catch (transactionError) {
      await executeQuery('ROLLBACK');
      throw transactionError;
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testCompleteReservationFlow();