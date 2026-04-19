const { executeQuery } = require('./config/database');

async function testDBConnection() {
  console.log('🔍 Testing database connection and reservations table...\n');
  
  try {
    // Test database connection
    const connectionResult = await executeQuery('SELECT 1 as test');
    if (connectionResult.success) {
      console.log('✅ Database connection successful');
    } else {
      console.log('❌ Database connection failed:', connectionResult.error);
      return;
    }

    // Check reservations table structure
    const describeResult = await executeQuery('DESCRIBE reservations');
    if (describeResult.success) {
      console.log('\n✅ Reservations table structure:');
      describeResult.data.forEach(row => {
        console.log(`   - ${row.Field}: ${row.Type} ${row.Null === 'NO' ? 'NOT NULL' : ''} ${row.Key || ''} ${row.Default ? 'DEFAULT ' + row.Default : ''}`);
      });
    } else {
      console.log('❌ Failed to describe reservations table:', describeResult.error);
    }

    // Check reservation_details table structure
    const describeDetailsResult = await executeQuery('DESCRIBE reservation_details');
    if (describeDetailsResult.success) {
      console.log('\n✅ Reservation_details table structure:');
      describeDetailsResult.data.forEach(row => {
        console.log(`   - ${row.Field}: ${row.Type} ${row.Null === 'NO' ? 'NOT NULL' : ''} ${row.Key || ''} ${row.Default ? 'DEFAULT ' + row.Default : ''}`);
      });
    } else {
      console.log('❌ Failed to describe reservation_details table:', describeDetailsResult.error);
    }

    // Check existing reservations
    const countResult = await executeQuery('SELECT COUNT(*) as count FROM reservations');
    if (countResult.success) {
      console.log(`\n📊 Total reservations: ${countResult.data[0].count}`);
    } else {
      console.log('❌ Failed to count reservations:', countResult.error);
    }

    // Check max ID
    const maxIdResult = await executeQuery('SELECT MAX(id) as maxId FROM reservations');
    if (maxIdResult.success) {
      console.log(`\n🔢 Max ID: ${maxIdResult.data[0].maxId || 'NULL'}`);
    } else {
      console.log('❌ Failed to get max ID:', maxIdResult.error);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testDBConnection();