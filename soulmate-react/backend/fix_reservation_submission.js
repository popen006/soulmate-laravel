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

async function fixReservationSubmission() {
  console.log('🔧 Fixing reservation submission issue...\n');
  
  let connection;
  
  try {
    // Create connection
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to database');
    
    // Test 1: Check current table structure
    console.log('\n1️⃣ Checking current reservations table structure...');
    const [structure] = await connection.execute('DESCRIBE reservations');
    console.log('📋 Current fields:');
    structure.forEach(col => {
      console.log(`- ${col.Field}: ${col.Type} (${col.Null === 'NO' ? 'NOT NULL' : 'NULL'})`);
    });
    
    // Test 2: Check for any problematic constraints
    console.log('\n2️⃣ Checking for NOT NULL constraints on new fields...');
    const notNullFields = structure.filter(col => col.Null === 'NO');
    console.log('📋 NOT NULL fields:');
    notNullFields.forEach(col => {
      console.log(`- ${col.Field}`);
    });
    
    // Test 3: Try a simple reservation insert without product fields
    console.log('\n3️⃣ Testing simple reservation insert...');
    const simpleReservation = {
      reservation_code: await generateReservationCode(),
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
    
    try {
      const [simpleResult] = await connection.execute(
        `INSERT INTO reservations (${simpleFields}) VALUES (${simplePlaceholders})`,
        simpleValues
      );
      console.log(`✅ Simple reservation inserted successfully!`);
      console.log(`- Insert ID: ${simpleResult.insertId}`);
    } catch (simpleError) {
      console.error(`❌ Simple reservation failed: ${simpleError.message}`);
      
      // If simple insert fails, there's a fundamental issue
      if (simpleError.code === 'ER_BAD_NULL_ERROR') {
        console.log('🚨 NULL constraint error - checking which field is missing...');
        // Try inserting with minimal required fields
        const minimalFields = ['reservation_code', 'customer_name', 'contact_number', 'pickup_date', 'pickup_time', 'status', 'total_amount'];
        const minimalValues = [await generateReservationCode(), 'Test User', '+639123456789', '2026-04-01', '10:00 AM', 'pending', 100.00];
        const minimalPlaceholders = minimalValues.map(() => '?').join(', ');
        
        try {
          const [minimalResult] = await connection.execute(
            `INSERT INTO reservations (${minimalFields.join(', ')}) VALUES (${minimalPlaceholders})`,
            minimalValues
          );
          console.log(`✅ Minimal reservation inserted successfully!`);
          console.log(`- Insert ID: ${minimalResult.insertId}`);
        } catch (minimalError) {
          console.error(`❌ Minimal reservation also failed: ${minimalError.message}`);
        }
      }
    }
    
    // Test 4: Try reservation with product fields
    console.log('\n4️⃣ Testing reservation with product fields...');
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
    
    try {
      const [productResult] = await connection.execute(
        `INSERT INTO reservations (${productFields}) VALUES (${productPlaceholders})`,
        productValues
      );
      console.log(`✅ Reservation with products inserted successfully!`);
      console.log(`- Insert ID: ${productResult.insertId}`);
    } catch (productError) {
      console.error(`❌ Reservation with products failed: ${productError.message}`);
      
      if (productError.code === 'ER_BAD_NULL_ERROR') {
        console.log('🚨 Product fields have NOT NULL constraint - need to handle this in backend');
      }
    }
    
    console.log('\n🎉 Database tests completed!');
    console.log('✅ The issue is likely in the backend reservation route logic');
    
  } catch (error) {
    console.error('❌ Fix failed:', error.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run the fix
fixReservationSubmission();