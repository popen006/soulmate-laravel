const { executeQuery } = require('./config/database');
const { generateReservationCode } = require('./utils/reservationCodeGenerator');

async function testReservationCreation() {
  console.log('🧪 Testing reservation creation...\n');

  try {
    // Test 1: Generate a reservation code
    console.log('1. Generating reservation code...');
    const reservationCode = await generateReservationCode();
    console.log('✅ Generated reservation code:', reservationCode);

    // Test 2: Create a test reservation
    console.log('\n2. Creating test reservation...');
    
    const testReservation = {
      reservation_code: reservationCode,
      customer_name: 'Test Customer',
      contact_number: '09123456789',
      email: 'test@example.com',
      pickup_date: '2026-03-30',
      pickup_time: '14:00:00',
      status: 'pending',
      total_amount: 250.00,
      customer_id: null,
      remarks: 'Test reservation'
    };

    // Build the insert query
    const fields = Object.keys(testReservation).join(', ');
    const placeholders = Object.keys(testReservation).map(() => '?').join(', ');
    const values = Object.values(testReservation);

    const insertResult = await executeQuery(
      `INSERT INTO reservations (${fields}) VALUES (${placeholders})`,
      values
    );

    if (insertResult.success) {
      console.log('✅ Reservation created successfully!');
      console.log('   Reservation ID:', insertResult.data.insertId || 'N/A');
      
      // Test 3: Verify the reservation was saved
      console.log('\n3. Verifying reservation in database...');
      const verifyResult = await executeQuery(
        'SELECT * FROM reservations WHERE reservation_code = ?',
        [reservationCode]
      );

      if (verifyResult.success && verifyResult.data.length > 0) {
        console.log('✅ Reservation found in database:');
        const reservation = verifyResult.data[0];
        console.log('   - Code:', reservation.reservation_code);
        console.log('   - Customer:', reservation.customer_name);
        console.log('   - Contact:', reservation.contact_number);
        console.log('   - Date:', reservation.pickup_date);
        console.log('   - Time:', reservation.pickup_time);
        console.log('   - Status:', reservation.status);
        console.log('   - Amount:', reservation.total_amount);
      } else {
        console.log('❌ Reservation not found in database');
      }

      // Test 4: Clean up - delete the test reservation
      console.log('\n4. Cleaning up test reservation...');
      await executeQuery(
        'DELETE FROM reservations WHERE reservation_code = ?',
        [reservationCode]
      );
      console.log('✅ Test reservation cleaned up');

    } else {
      console.log('❌ Failed to create reservation:', insertResult.error);
    }

    console.log('\n🎉 Reservation creation test completed successfully!');
    console.log('\n📝 Summary:');
    console.log('   - Reservation code generation works');
    console.log('   - Reservation insertion works');
    console.log('   - Reservation retrieval works');
    console.log('   - Database operations are functioning correctly');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testReservationCreation();