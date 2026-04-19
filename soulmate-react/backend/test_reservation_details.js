const express = require('express');
const { executeQuery } = require('./config/database');
const { generateReservationCode } = require('./utils/reservationCodeGenerator');

async function testReservationDetails() {
  console.log('🧪 Testing Reservation Details Population...\n');

  try {
    // Test 1: Check if reservation_details table exists
    console.log('1. Checking reservation_details table...');
    const tableCheck = await executeQuery('SHOW TABLES LIKE "reservation_details"');
    if (tableCheck.success && tableCheck.data.length > 0) {
      console.log('✅ reservation_details table exists');
    } else {
      console.log('❌ reservation_details table does not exist');
      return;
    }

    // Test 2: Create a test reservation with details
    console.log('\n2. Creating test reservation with details...');
    const reservationCode = await generateReservationCode();
    
    const testReservation = {
      pickupDate: '2024-03-26',
      pickupTime: '10:00 AM',
      contactNumber: '+639123456789',
      specialInstructions: 'Test reservation with details',
      customerId: 1,
      userName: 'Test User',
      userEmail: 'test@example.com',
      orderItems: [
        { productId: 1, quantity: 2, price: 120.00, remarks: 'Test item 1' },
        { productId: 2, quantity: 1, price: 130.00, remarks: 'Test item 2' }
      ],
      totalAmount: 370.00,
      status: 'pending'
    };

    const connection = await require('./config/database').pool.getConnection();
    
    try {
      await connection.beginTransaction();
      
      // Insert reservation
      const fields = ['reservation_code', 'customer_name', 'contact_number', 'email', 'pickup_date', 'pickup_time', 'status', 'total_amount', 'remarks', 'customer_id'];
      const values = [reservationCode, testReservation.userName, testReservation.contactNumber, testReservation.userEmail, testReservation.pickupDate, testReservation.pickupTime, testReservation.status, testReservation.totalAmount, testReservation.specialInstructions, testReservation.customerId];
      
      const [reservationResult] = await connection.execute(
        `INSERT INTO reservations (${fields.join(', ')}) VALUES (${fields.map(() => '?').join(', ')})`,
        values
      );

      if (!reservationResult || reservationResult.affectedRows === 0) {
        throw new Error('Failed to insert reservation');
      }

      const [lastInsertResult] = await connection.execute('SELECT LAST_INSERT_ID() as id');
      const reservationId = lastInsertResult[0].id;
      console.log(`✅ Reservation created with ID: ${reservationId}`);

      // Insert reservation details
      console.log('\n3. Inserting reservation details...');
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

      const [detailsResult] = await connection.execute(
        `INSERT INTO reservation_details (reservation_id, product_id, quantity, price, subtotal, discount, tax, status, remarks) 
         VALUES ${detailPlaceholders.join(', ')}`,
        detailValues
      );

      if (detailsResult && detailsResult.affectedRows > 0) {
        console.log(`✅ Reservation details created successfully (${detailsResult.affectedRows} rows)`);
      } else {
        console.log('❌ Reservation details creation failed');
        throw new Error('Failed to insert reservation details');
      }

      await connection.commit();
      console.log('✅ Transaction committed successfully');

      // Test 4: Retrieve reservation with details
      console.log('\n4. Retrieving reservation with details...');
      const [reservationWithDetails] = await connection.execute(
        `SELECT r.*, rd.detail_id, rd.product_id, rd.quantity, rd.price, rd.subtotal, rd.status as detail_status, rd.remarks
         FROM reservations r 
         LEFT JOIN reservation_details rd ON r.id = rd.reservation_id 
         WHERE r.id = ?`,
        [reservationId]
      );

      if (reservationWithDetails && reservationWithDetails.length > 0) {
        console.log('✅ Reservation retrieved with details:');
        reservationWithDetails.forEach(row => {
          console.log(`   Reservation: ${row.reservation_code} - ${row.customer_name}`);
          console.log(`   Pickup: ${row.pickup_date} at ${row.pickup_time}`);
          console.log(`   Total: ${row.total_amount}`);
          if (row.detail_id) {
            console.log(`   Detail: Product ${row.product_id}, Qty: ${row.quantity}, Price: ${row.price}, Subtotal: ${row.subtotal}`);
          }
        });
      }

      // Test 5: Count reservation details
      console.log('\n5. Counting reservation details...');
      const [detailsCount] = await connection.execute(
        'SELECT COUNT(*) as count FROM reservation_details WHERE reservation_id = ?',
        [reservationId]
      );

      console.log(`✅ Found ${detailsCount[0].count} reservation details for reservation ${reservationId}`);

      // Clean up test data
      console.log('\n6. Cleaning up test data...');
      await connection.execute('DELETE FROM reservation_details WHERE reservation_id = ?', [reservationId]);
      await connection.execute('DELETE FROM reservations WHERE id = ?', [reservationId]);
      console.log('✅ Test data cleaned up');

      console.log('\n🎉 Reservation details are working correctly!');

    } catch (transactionError) {
      await connection.rollback();
      console.error('❌ Transaction failed:', transactionError.message);
      throw transactionError;
    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testReservationDetails().then(() => {
  console.log('\n🏁 Test completed');
  process.exit(0);
}).catch((error) => {
  console.error('❌ Test execution failed:', error);
  process.exit(1);
});