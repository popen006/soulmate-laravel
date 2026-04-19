const mysql = require('mysql2/promise');

async function checkProductStatus() {
  try {
    console.log('🔍 Checking product statuses...');
    
    const connection = await mysql.createConnection({
      host: 'localhost',
      port: 3306,
      user: 'root',
      password: '',
      database: 'soulmate_korean_food_mart'
    });
    
    console.log('✅ Database connected successfully');
    
    // Check product statuses
    const [rows] = await connection.execute('SELECT product_id, product_name, status FROM products LIMIT 10');
    console.log('\n📋 Product Status Check:');
    rows.forEach(row => {
      console.log(`Product ${row.product_id}: ${row.product_name} - Status: '${row.status}'`);
    });
    
    // Check status counts
    const [statusCounts] = await connection.execute('SELECT status, COUNT(*) as count FROM products GROUP BY status');
    console.log('\n📊 Status counts:');
    statusCounts.forEach(row => {
      console.log(`${row.status}: ${row.count}`);
    });
    
    await connection.end();
    console.log('\n✅ Check complete');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkProductStatus();