const { executeQuery } = require('./config/database');

async function checkReservationsTable() {
  console.log('🔍 Checking reservations table structure...\n');
  
  try {
    // Check if the table exists and its structure
    const describeResult = await executeQuery('DESCRIBE reservations');
    if (describeResult.success) {
      console.log('✅ Reservations table structure:');
      describeResult.data.forEach(row => {
        console.log(`   - ${row.Field}: ${row.Type} ${row.Null === 'NO' ? 'NOT NULL' : ''} ${row.Key || ''} ${row.Default ? 'DEFAULT ' + row.Default : ''}`);
      });
    } else {
      console.log('❌ Failed to describe reservations table:', describeResult.error);
    }

    // Check if there are any existing reservations
    const countResult = await executeQuery('SELECT COUNT(*) as count FROM reservations');
    if (countResult.success) {
      console.log(`\n📊 Total reservations: ${countResult.data[0].count}`);
    } else {
      console.log('❌ Failed to count reservations:', countResult.error);
    }

    // Try to get the max id
    const maxIdResult = await executeQuery('SELECT MAX(id) as maxId FROM reservations');
    if (maxIdResult.success) {
      console.log(`\n🔢 Max ID: ${maxIdResult.data[0].maxId || 'NULL'}`);
    } else {
      console.log('❌ Failed to get max ID:', maxIdResult.error);
    }

  } catch (error) {
    console.error('❌ Error checking reservations table:', error.message);
  }
}

checkReservationsTable();