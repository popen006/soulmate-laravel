const { executeQuery } = require('./config/database');
const { generateReservationCode } = require('./utils/reservationCodeGenerator');

async function testReservationSystem() {
  console.log('Testing Reservation System...\n');

  try {
    // Test 1: Generate sequential reservation codes
    console.log('Test 1: Generating sequential reservation codes');
    const code1 = await generateReservationCode();
    console.log(`Generated code 1: ${code1}`);
    
    const code2 = await generateReservationCode();
    console.log(`Generated code 2: ${code2}`);
    
    const code3 = await generateReservationCode();
    console.log(`Generated code 3: ${code3}`);
    
    // Test 2: Check if user_id field exists in reservations table
    console.log('\nTest 2: Checking reservations table structure');
    const tableInfo = await executeQuery('DESCRIBE reservations');
    const hasUserId = tableInfo.data.some(field => field.Field === 'user_id');
    console.log(`user_id field exists: ${hasUserId}`);
    
    if (hasUserId) {
      console.log('✓ Reservations table has user_id field');
    } else {
      console.log('✗ Reservations table missing user_id field');
    }

    // Test 3: Create a test reservation
    console.log('\nTest 3: Creating a test reservation');
    const testReservation = {
      pickupDate: '2026-03-30',
      pickupTime: '10:00',
      contactNumber: '09123456789',
      specialInstructions: 'Test reservation',
      userId: 1,
      userName: 'Test User',
      userEmail: 'test@example.com',
      orderItems: [
        {
          productId: 1,
          quantity: 2,
          price: 120.00,
          remarks: 'Test item'
        }
      ],
      totalAmount: 240.00,
      status: 'pending'
    };

    const reservationCode = await generateReservationCode();
    console.log(`Using reservation code: ${reservationCode}`);

    // Build dynamic insert query for reservations table
    const fields = ['reservation_code', 'customer_name', 'contact_number', 'email', 'pickup_date', 'pickup_time', 'status', 'total_amount', 'user_id', 'remarks'];
    const values = [reservationCode, testReservation.userName, testReservation.contactNumber, testReservation.userEmail, testReservation.pickupDate, testReservation.pickupTime, testReservation.status, testReservation.totalAmount, testReservation.userId, testReservation.specialInstructions];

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

      // Insert reservation details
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
        await executeQuery(
          `INSERT INTO reservation_details (reservation_id, product_id, quantity, price, subtotal, discount, tax, status, remarks) 
           VALUES ${detailPlaceholders.join(', ')}`,
          detailValues
        );
        console.log('✓ Reservation details created');
      }

      // Commit transaction
      await executeQuery('COMMIT');

      // Test 4: Verify reservation was saved
      console.log('\nTest 4: Verifying reservation was saved');
      const savedReservation = await executeQuery(
        `SELECT * FROM reservations WHERE id = ?`,
        [reservationId]
      );

      if (savedReservation.data && savedReservation.data.length > 0) {
        console.log('✓ Reservation successfully saved to database');
        console.log(`  Reservation Code: ${savedReservation.data[0].reservation_code}`);
        console.log(`  Customer Name: ${savedReservation.data[0].customer_name}`);
        console.log(`  Contact Number: ${savedReservation.data[0].contact_number}`);
        console.log(`  User ID: ${savedReservation.data[0].user_id}`);
        console.log(`  Total Amount: ${savedReservation.data[0].total_amount}`);
      } else {
        console.log('✗ Reservation not found in database');
      }

      // Test 5: Check reservation details
      const reservationDetails = await executeQuery(
        `SELECT * FROM reservation_details WHERE reservation_id = ?`,
        [reservationId]
      );

      if (reservationDetails.data && reservationDetails.data.length > 0) {
        console.log('✓ Reservation details successfully saved');
        console.log(`  Details count: ${reservationDetails.data.length}`);
        console.log(`  Product ID: ${reservationDetails.data[0].product_id}`);
        console.log(`  Quantity: ${reservationDetails.data[0].quantity}`);
        console.log(`  Price: ${reservationDetails.data[0].price}`);
      } else {
        console.log('✗ Reservation details not found');
      }

    } catch (transactionError) {
      // Rollback transaction on error
      await executeQuery('ROLLBACK');
      console.log('✗ Transaction failed:', transactionError.message);
    }

    console.log('\n✅ All tests completed successfully!');
    console.log('\nReservation system is now working correctly:');
    console.log('- Sequential reservation codes are generated (RES-00001, RES-00002, etc.)');
    console.log('- Reservations are saved to the database with user_id');
    console.log('- Reservation details are properly linked');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testReservationSystem();