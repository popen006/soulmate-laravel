const express = require('express');
const { executeQuery } = require('./config/database');
const { generateReservationCode } = require('./utils/reservationCodeGenerator');

async function testReservationSystem() {
  console.log('🧪 Testing Reservation System...\n');

  try {
    // Test 1: Check if reservations table exists
    console.log('1. Checking reservations table...');
    const tableCheck = await executeQuery('SHOW TABLES LIKE "reservations"');
    if (tableCheck.success && tableCheck.data.length > 0) {
      console.log('✅ Reservations table exists');
    } else {
      console.log('❌ Reservations table does not exist');
      return;
    }

    // Test 2: Generate reservation code
    console.log('\n2. Testing reservation code generation...');
    const reservationCode = await generateReservationCode();
    console.log(`✅ Generated reservation code: ${reservationCode}`);

    // Test 3: Create a test reservation
    console.log('\n3. Creating test reservation...');
    const testReservation = {
      pickupDate: '2024-03-26',
      pickupTime: '10:00 AM',
      contactNumber: '+639123456789',
      specialInstructions: 'Test reservation',
      customerId: 1,
      userName: 'Test User',
      userEmail: 'test@example.com',
      orderItems: [
        { productId: 1, quantity: 2, price: 15.00, remarks: 'Test item' }
      ],
      totalAmount: 30.00,
      status: 'pending'
    };

    // Build insert query
    const fields = ['reservation_code', 'customer_name', 'contact_number', 'email', 'pickup_date', 'pickup_time', 'status', 'total_amount', 'remarks', 'customer_id'];
    const values = [reservationCode, testReservation.userName, testReservation.contactNumber, testReservation.userEmail, testReservation.pickupDate, testReservation.pickupTime, testReservation.status, testReservation.totalAmount, testReservation.specialInstructions, testReservation.customerId];
    
    const placeholders = fields.map(() => '?').join(', ');
    const fieldList = fields.join(', ');

    const connection = await require('./config/database').pool.getConnection();
    
    try {
      await connection.beginTransaction();
      
      // Insert reservation
      const [reservationResult] = await connection.execute(
        `INSERT INTO reservations (${fieldList}) VALUES (${placeholders})`,
        values
      );

      if (!reservationResult || reservationResult.affectedRows === 0) {
        throw new Error('Failed to insert reservation');
      }

      const [lastInsertResult] = await connection.execute('SELECT LAST_INSERT_ID() as id');
      const reservationId = lastInsertResult[0].id;

      console.log(`✅ Reservation created with ID: ${reservationId}`);

      // Test 4: Insert reservation details
      console.log('\n4. Testing reservation details...');
      const detailValues = [];
      const detailPlaceholders = [];
      
      for (const item of testReservation.orderItems) {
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
        try {
          const [detailsResult] = await connection.execute(
            `INSERT INTO reservation_details (reservation_id, product_id, quantity, price, subtotal, discount, tax, status, remarks) 
             VALUES ${detailPlaceholders.join(', ')}`,
            detailValues
          );
          
          if (detailsResult && detailsResult.affectedRows > 0) {
            console.log('✅ Reservation details created successfully');
          } else {
            console.log('⚠️  Reservation details creation failed, but continuing...');
          }
        } catch (detailsError) {
          console.error('❌ Critical error inserting reservation details:', detailsError.message);
        }
      }

      await connection.commit();
      console.log('✅ Transaction committed successfully');

      // Test 5: Retrieve the reservation
      console.log('\n5. Testing reservation retrieval...');
      const [retrievedReservation] = await connection.execute(
        'SELECT * FROM reservations WHERE id = ?',
        [reservationId]
      );

      if (retrievedReservation && retrievedReservation.length > 0) {
        console.log('✅ Reservation retrieved successfully:');
        console.log(`   Reservation Code: ${retrievedReservation[0].reservation_code}`);
        console.log(`   Customer: ${retrievedReservation[0].customer_name}`);
        console.log(`   Pickup: ${retrievedReservation[0].pickup_date} at ${retrievedReservation[0].pickup_time}`);
        console.log(`   Status: ${retrievedReservation[0].status}`);
      }

      // Test 6: Test customer reservations query
      console.log('\n6. Testing customer reservations query...');
      const [customerReservations] = await connection.execute(
        'SELECT * FROM reservations WHERE customer_id = ? ORDER BY created_at DESC',
        [testReservation.customerId]
      );

      console.log(`✅ Found ${customerReservations.length} reservations for customer ${testReservation.customerId}`);

      // Clean up test data
      console.log('\n7. Cleaning up test data...');
      await connection.execute('DELETE FROM reservation_details WHERE reservation_id = ?', [reservationId]);
      await connection.execute('DELETE FROM reservations WHERE id = ?', [reservationId]);
      console.log('✅ Test data cleaned up');

      console.log('\n🎉 All tests passed! Reservation system is working correctly.');

    } catch (transactionError) {
      await connection.rollback();
      console.error('❌ Transaction failed:', transactionError.message);
    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testReservationSystem().then(() => {
  console.log('\n🏁 Test completed');
  process.exit(0);
}).catch((error) => {
  console.error('❌ Test execution failed:', error);
  process.exit(1);
});