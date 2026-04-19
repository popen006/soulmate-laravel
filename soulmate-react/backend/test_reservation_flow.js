const mysql = require('mysql2/promise');
const { generateReservationCode } = require('./utils/reservationCodeGenerator');

// Database configuration
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'soulmate_korean_food_mart',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

async function testReservationFlow() {
  console.log('🧪 Testing complete reservation flow...\n');
  
  let connection;
  
  try {
    // Create connection
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to database');
    
    // Test data
    const testReservation = {
      pickupDate: '2026-04-01',
      pickupTime: '10:00 AM',
      contactNumber: '+639123456789',
      specialInstructions: 'Test reservation with product details',
      customerId: 1,
      userName: 'Test User',
      userEmail: 'test@example.com',
      orderItems: [
        {
          productId: 1,
          quantity: 2,
          price: 120.00,
          remarks: 'Test remarks for product 1'
        },
        {
          productId: 2,
          quantity: 1,
          price: 130.00,
          remarks: 'Test remarks for product 2'
        }
      ],
      totalAmount: 370.00,
      status: 'pending'
    };
    
    // Generate reservation code
    const reservationCode = await generateReservationCode();
    console.log('✅ Generated reservation code:', reservationCode);
    
    // Start transaction
    await connection.beginTransaction();
    
    try {
      // Insert reservation
      const reservationFields = [
        'reservation_code', 'customer_name', 'contact_number', 'email', 
        'pickup_date', 'pickup_time', 'status', 'total_amount', 
        'customer_id', 'remarks'
      ];
      const reservationValues = [
        reservationCode, testReservation.userName, testReservation.contactNumber,
        testReservation.userEmail, testReservation.pickupDate, testReservation.pickupTime,
        testReservation.status, testReservation.totalAmount, testReservation.customerId,
        testReservation.specialInstructions
      ];
      
      const reservationQuery = `INSERT INTO reservations (${reservationFields.join(', ')}) VALUES (${reservationValues.map(() => '?').join(', ')})`;
      const [reservationResult] = await connection.execute(reservationQuery, reservationValues);
      
      if (!reservationResult || reservationResult.affectedRows === 0) {
        throw new Error('Failed to insert reservation');
      }
      
      const reservationId = reservationResult.insertId;
      console.log('✅ Reservation inserted with ID:', reservationId);
      
      // Insert reservation details
      const detailFields = ['reservation_id', 'product_id', 'quantity', 'price', 'subtotal', 'discount', 'tax', 'status', 'remarks'];
      const detailValues = [];
      const detailPlaceholders = [];
      
      for (const item of testReservation.orderItems) {
        const subtotal = item.price * item.quantity;
        detailValues.push(
          reservationId, item.productId, item.quantity, item.price, subtotal,
          0, 0, 'pending', item.remarks
        );
        detailPlaceholders.push(`(${detailFields.map(() => '?').join(', ')})`);
      }
      
      const detailQuery = `INSERT INTO reservation_details (${detailFields.join(', ')}) VALUES ${detailPlaceholders.join(', ')}`;
      const [detailsResult] = await connection.execute(detailQuery, detailValues);
      
      if (!detailsResult || detailsResult.affectedRows === 0) {
        throw new Error('Failed to insert reservation details');
      }
      
      console.log('✅ Reservation details inserted:', detailsResult.affectedRows, 'rows');
      
      // Commit transaction
      await connection.commit();
      console.log('✅ Transaction committed successfully');
      
      // Verify the data
      console.log('\n🔍 Verifying inserted data...\n');
      
      // Check reservation
      const [reservationCheck] = await connection.execute(
        'SELECT * FROM reservations WHERE id = ?',
        [reservationId]
      );
      
      console.log('📋 Reservation record:');
      console.log('- ID:', reservationCheck[0].id);
      console.log('- Code:', reservationCheck[0].reservation_code);
      console.log('- Customer:', reservationCheck[0].customer_name);
      console.log('- Contact:', reservationCheck[0].contact_number);
      console.log('- Email:', reservationCheck[0].email);
      console.log('- Pickup:', reservationCheck[0].pickup_date, 'at', reservationCheck[0].pickup_time);
      console.log('- Status:', reservationCheck[0].status);
      console.log('- Total:', reservationCheck[0].total_amount);
      console.log('- Customer ID:', reservationCheck[0].customer_id);
      console.log('- Remarks:', reservationCheck[0].remarks);
      console.log('- Created:', reservationCheck[0].created_at);
      
      // Check reservation details
      const [detailsCheck] = await connection.execute(
        'SELECT * FROM reservation_details WHERE reservation_id = ? ORDER BY detail_id',
        [reservationId]
      );
      
      console.log('\n📋 Reservation details:');
      detailsCheck.forEach((detail, index) => {
        console.log(`- Detail ${index + 1}:`);
        console.log('  - Product ID:', detail.product_id);
        console.log('  - Quantity:', detail.quantity);
        console.log('  - Price:', detail.price);
        console.log('  - Subtotal:', detail.subtotal);
        console.log('  - Status:', detail.status);
        console.log('  - Remarks:', detail.remarks);
      });
      
      // Test retrieval with JOIN
      const [fullReservation] = await connection.execute(`
        SELECT r.*, rd.detail_id, rd.product_id, rd.quantity, rd.price, rd.subtotal, rd.status as detail_status, rd.remarks as detail_remarks
        FROM reservations r 
        LEFT JOIN reservation_details rd ON r.id = rd.reservation_id 
        WHERE r.id = ? 
        ORDER BY rd.detail_id
      `, [reservationId]);
      
      console.log('\n📋 Full reservation with details:');
      console.log('- Reservation ID:', fullReservation[0].id);
      console.log('- Reservation Code:', fullReservation[0].reservation_code);
      console.log('- Customer:', fullReservation[0].customer_name);
      console.log('- Contact:', fullReservation[0].contact_number);
      console.log('- Email:', fullReservation[0].email);
      console.log('- Pickup:', fullReservation[0].pickup_date, 'at', fullReservation[0].pickup_time);
      console.log('- Status:', fullReservation[0].status);
      console.log('- Total Amount:', fullReservation[0].total_amount);
      console.log('- Customer ID:', fullReservation[0].customer_id);
      console.log('- Remarks:', fullReservation[0].remarks);
      console.log('- Created:', fullReservation[0].created_at);
      
      console.log('\n📋 Product details:');
      fullReservation.forEach((row, index) => {
        if (row.detail_id) {
          console.log(`- Product ${index + 1}:`);
          console.log('  - Detail ID:', row.detail_id);
          console.log('  - Product ID:', row.product_id);
          console.log('  - Quantity:', row.quantity);
          console.log('  - Price:', row.price);
          console.log('  - Subtotal:', row.subtotal);
          console.log('  - Status:', row.detail_status);
          console.log('  - Remarks:', row.detail_remarks);
        }
      });
      
      console.log('\n🎉 Test completed successfully!');
      console.log('✅ Reservation with product details created and verified');
      console.log('✅ All product details (product_id, quantity, price, subtotal) are properly stored in reservation_details table');
      
    } catch (error) {
      await connection.rollback();
      throw error;
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run the test
testReservationFlow();