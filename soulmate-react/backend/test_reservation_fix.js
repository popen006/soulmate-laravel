const { executeQuery } = require('./config/database');
const { generateReservationCode } = require('./utils/reservationCodeGenerator');

async function testReservationFix() {
  console.log('🧪 Testing Reservation System Fixes...\n');

  try {
    // Test 1: Test reservation code generation
    console.log('1. Testing reservation code generation...');
    const code1 = await generateReservationCode();
    const code2 = await generateReservationCode();
    console.log(`   Generated codes: ${code1}, ${code2}`);
    
    if (code1 !== code2) {
      console.log('   ✅ Code generation working correctly\n');
    } else {
      console.log('   ❌ Code generation may have issues\n');
    }

    // Test 2: Test database connection and basic queries
    console.log('2. Testing database connection...');
    const connectionTest = await executeQuery('SELECT 1 as test');
    if (connectionTest.success) {
      console.log('   ✅ Database connection working\n');
    } else {
      console.log('   ❌ Database connection failed\n');
      return;
    }

    // Test 3: Test reservation table structure
    console.log('3. Testing reservation table structure...');
    const tableTest = await executeQuery('DESCRIBE reservations');
    if (tableTest.success) {
      console.log('   ✅ Reservation table exists and is accessible');
      console.log('   Table structure:');
      tableTest.data.forEach(row => {
        console.log(`     - ${row.Field} (${row.Type}) ${row.Null === 'NO' ? 'NOT NULL' : 'NULL'} ${row.Key || ''}`);
      });
      console.log();
    } else {
      console.log('   ❌ Reservation table issue\n');
    }

    // Test 4: Test reservation_details table structure
    console.log('4. Testing reservation_details table structure...');
    const detailsTableTest = await executeQuery('DESCRIBE reservation_details');
    if (detailsTableTest.success) {
      console.log('   ✅ Reservation_details table exists and is accessible');
      console.log('   Table structure:');
      detailsTableTest.data.forEach(row => {
        console.log(`     - ${row.Field} (${row.Type}) ${row.Null === 'NO' ? 'NOT NULL' : 'NULL'} ${row.Key || ''}`);
      });
      console.log();
    } else {
      console.log('   ❌ Reservation_details table issue\n');
    }

    // Test 5: Test a simple reservation creation (without actual data)
    console.log('5. Testing reservation creation logic...');
    try {
      const connection = require('./config/database').pool.getConnection();
      const conn = await connection;
      
      // Test transaction start
      await conn.beginTransaction();
      console.log('   ✅ Transaction control working');
      
      // Test LAST_INSERT_ID query
      const [lastIdResult] = await conn.execute('SELECT LAST_INSERT_ID() as id');
      console.log('   ✅ LAST_INSERT_ID query working');
      
      await conn.rollback();
      conn.release();
      console.log('   ✅ Transaction rollback working\n');
      
    } catch (error) {
      console.log(`   ❌ Transaction test failed: ${error.message}\n`);
    }

    console.log('🎉 Reservation system fix testing completed!');
    console.log('\n📋 Summary of fixes applied:');
    console.log('   1. Fixed transaction handling to use direct connection instead of prepared statements');
    console.log('   2. Fixed LAST_INSERT_ID usage to work with direct connection');
    console.log('   3. Improved reservation code generation to prevent duplicates');
    console.log('   4. Added proper error handling and connection management');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testReservationFix().catch(console.error);