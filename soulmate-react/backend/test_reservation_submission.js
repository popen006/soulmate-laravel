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

async function testReservationSubmission() {
  console.log('🧪 Testing reservation submission...\n');
  
  let connection;
  
  try {
    // Create connection
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to database');
    
    // Test data - simulate what the frontend sends
    const testReservation = {
      pickupDate: '2026-04-01',
      pickupTime: '10:00 AM',
      contactNumber: '+639123456789',
      specialInstructions: 'Test reservation',
      customerId: 1,
      userName: 'Test User',
      userEmail: 'test@example.com',
      orderItems: [
        {
          productId: 1,
          quantity: 2,
          price: 120.00,
          remarks: 'Test remarks'
        }
      ],
      totalAmount: 240.00,
      status: 'pending'
    };
    
    // Calculate product details for the main reservations table
    let productIds = '';
    let totalQuantity = 0;
    let avgPrice = 0;
    let totalSubtotal = 0;

    if (testReservation.orderItems && testReservation.orderItems.length > 0) {
      productIds = testReservation.orderItems.map(item => item.productId || item.product_id).join(',');
      totalQuantity = testReservation.orderItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
      totalSubtotal = testReservation.orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      avgPrice = testReservation.orderItems.length > 0 ? totalSubtotal / totalQuantity : 0;
    }
    
    console.log('📋 Test data:');
    console.log('- Product IDs:', productIds);
    console.log('- Total Quantity:', totalQuantity);
    console.log('- Average Price:', avgPrice);
    console.log('- Total Subtotal:', totalSubtotal);
    
    // Generate reservation code
    const reservationCode = await generateReservationCode();
    console.log('✅ Generated reservation code:', reservationCode);
    
    // Build dynamic insert query for reservations table
    const fields = ['reservation_code', 'customer_name', 'contact_number', 'email', 'pickup_date', 'pickup_time', 'status', 'total_amount', 'product_id', 'quantity', 'price', 'subtotal'];
    const values = [reservationCode, testReservation.userName, testReservation.contactNumber, testReservation.userEmail, testReservation.pickupDate, testReservation.pickupTime, testReservation.status, testReservation.totalAmount, productIds, totalQuantity, avgPrice, totalSubtotal];
    
    // Add optional fields
    if (testReservation.specialInstructions) {
      fields.push('remarks');
      values.push(testReservation.specialInstructions);
    }

    if (testReservation.customerId) {
      fields.push('customer_id');
      values.push(testReservation.customerId);
    }

    const placeholders = fields.map(() => '?').join(', ');
    const fieldList = fields.join(', ');
    
    console.log('\n📋 Insert query:');
    console.log(`INSERT INTO reservations (${fieldList}) VALUES (${placeholders})`);
    console.log('Values:', values);
    
    // Test the insert
    const [reservationResult] = await connection.execute(
      `INSERT INTO reservations (${fieldList}) VALUES (${placeholders})`,
      values
    );
    
    console.log('\n✅ Reservation inserted successfully!');
    console.log('- Affected rows:', reservationResult.affectedRows);
    console.log('- Insert ID:', reservationResult.insertId);
    
    // Verify the data
    const [reservationCheck] = await connection.execute(
      'SELECT * FROM reservations WHERE id = ?',
      [reservationResult.insertId]
    );
    
    console.log('\n📋 Inserted reservation data:');
    Object.keys(reservationCheck[0]).forEach(key => {
      console.log(`- ${key}: ${reservationCheck[0][key]}`);
    });
    
    console.log('\n🎉 Test completed successfully!');
    console.log('✅ Reservation submission is working correctly');
    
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
testReservationSubmission();