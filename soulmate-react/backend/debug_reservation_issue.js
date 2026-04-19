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

async function debugReservationIssue() {
  console.log('🔍 Debugging reservation submission issue...\n');
  
  let connection;
  
  try {
    // Test 1: Database Connection
    console.log('1️⃣ Testing database connection...');
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Database connection successful');
    
    // Test 2: Check reservations table structure
    console.log('\n2️⃣ Checking reservations table structure...');
    const [structure] = await connection.execute('DESCRIBE reservations');
    console.log('📋 Reservations table fields:');
    structure.forEach(col => {
      console.log(`- ${col.Field}: ${col.Type} (${col.Null === 'NO' ? 'NOT NULL' : 'NULL'}) ${col.Default ? `DEFAULT ${col.Default}` : ''}`);
    });
    
    // Test 3: Check if table exists and is accessible
    console.log('\n3️⃣ Testing table accessibility...');
    const [tableCheck] = await connection.execute('SELECT COUNT(*) as count FROM reservations');
    console.log(`✅ Reservations table accessible, current count: ${tableCheck[0].count}`);
    
    // Test 4: Generate reservation code
    console.log('\n4️⃣ Testing reservation code generation...');
    const reservationCode = await generateReservationCode();
    console.log(`✅ Generated reservation code: ${reservationCode}`);
    
    // Test 5: Test simple reservation insert
    console.log('\n5️⃣ Testing simple reservation insert...');
    const simpleReservation = {
      reservation_code: reservationCode,
      customer_name: 'Test User',
      contact_number: '+639123456789',
      email: 'test@example.com',
      pickup_date: '2026-04-01',
      pickup_time: '10:00 AM',
      status: 'pending',
      total_amount: 100.00
    };
    
    const simpleFields = Object.keys(simpleReservation).join(', ');
    const simpleValues = Object.values(simpleReservation);
    const simplePlaceholders = simpleValues.map(() => '?').join(', ');
    
    console.log(`📋 Insert query: INSERT INTO reservations (${simpleFields}) VALUES (${simplePlaceholders})`);
    console.log(`📋 Values: ${JSON.stringify(simpleValues)}`);
    
    const [simpleResult] = await connection.execute(
      `INSERT INTO reservations (${simpleFields}) VALUES (${simplePlaceholders})`,
      simpleValues
    );
    
    console.log(`✅ Simple reservation inserted successfully!`);
    console.log(`- Affected rows: ${simpleResult.affectedRows}`);
    console.log(`- Insert ID: ${simpleResult.insertId}`);
    
    // Test 6: Test reservation with product fields
    console.log('\n6️⃣ Testing reservation with product fields...');
    const reservationWithProducts = {
      reservation_code: await generateReservationCode(),
      customer_name: 'Test User',
      contact_number: '+639123456789',
      email: 'test@example.com',
      pickup_date: '2026-04-01',
      pickup_time: '10:00 AM',
      status: 'pending',
      total_amount: 240.00,
      product_id: '1,2',
      quantity: 3,
      price: 80.00,
      subtotal: 240.00
    };
    
    const productFields = Object.keys(reservationWithProducts).join(', ');
    const productValues = Object.values(reservationWithProducts);
    const productPlaceholders = productValues.map(() => '?').join(', ');
    
    console.log(`📋 Insert query: INSERT INTO reservations (${productFields}) VALUES (${productPlaceholders})`);
    console.log(`📋 Values: ${JSON.stringify(productValues)}`);
    
    const [productResult] = await connection.execute(
      `INSERT INTO reservations (${productFields}) VALUES (${productPlaceholders})`,
      productValues
    );
    
    console.log(`✅ Reservation with products inserted successfully!`);
    console.log(`- Affected rows: ${productResult.affectedRows}`);
    console.log(`- Insert ID: ${productResult.insertId}`);
    
    // Test 7: Verify the data was inserted
    console.log('\n7️⃣ Verifying inserted data...');
    const [verification] = await connection.execute(
      'SELECT * FROM reservations WHERE reservation_code = ? OR reservation_code = ?',
      [reservationCode, reservationWithProducts.reservation_code]
    );
    
    console.log('📋 Inserted reservations:');
    verification.forEach((res, index) => {
      console.log(`Reservation ${index + 1}:`);
      Object.keys(res).forEach(key => {
        console.log(`  ${key}: ${res[key]}`);
      });
    });
    
    console.log('\n🎉 All tests passed! Database is working correctly.');
    console.log('✅ Reservation submission should work properly now.');
    
  } catch (error) {
    console.error('❌ Debug failed:', error.message);
    console.error('Stack:', error.stack);
    
    // Try to provide more specific error information
    if (error.code === 'ER_NO_SUCH_TABLE') {
      console.error('🚨 The reservations table does not exist!');
    } else if (error.code === 'ER_DUP_ENTRY') {
      console.error('🚨 Duplicate entry error - reservation code might already exist');
    } else if (error.code === 'ER_BAD_NULL_ERROR') {
      console.error('🚨 NULL value error - required field is missing');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('🚨 Access denied - check database credentials');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('🚨 Database does not exist - check database name');
    }
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run the debug
debugReservationIssue();