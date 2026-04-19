const mysql = require('mysql2/promise');

async function checkInventoryStructure() {
  try {
    console.log('🔍 Checking inventory table structure...');
    
    const connection = await mysql.createConnection({
      host: 'localhost',
      port: 3306,
      user: 'root',
      password: '',
      database: 'soulmate_korean_food_mart'
    });
    
    // Check table structure
    const [columns] = await connection.execute('DESCRIBE inventory');
    console.log('\n📋 Inventory Table Structure:');
    columns.forEach(col => {
      console.log(`${col.Field}: ${col.Type} (${col.Null === 'NO' ? 'NOT NULL' : 'NULL'})`);
    });
    
    // Check sample inventory records
    const [inventoryRows] = await connection.execute('SELECT * FROM inventory LIMIT 10');
    console.log('\n📦 Sample Inventory Records:');
    inventoryRows.forEach(row => {
      console.log(`Product ${row.product_id}: ${row.transaction_type} ${row.quantity} units, Current Stock: ${row.current_stock}, Date: ${row.transaction_date}`);
    });
    
    // Check how many records per product
    const [productCounts] = await connection.execute('SELECT product_id, COUNT(*) as record_count, MAX(transaction_date) as latest_date FROM inventory GROUP BY product_id ORDER BY record_count DESC LIMIT 10');
    console.log('\n📊 Inventory Records per Product:');
    productCounts.forEach(row => {
      console.log(`Product ${row.product_id}: ${row.record_count} records, Latest: ${row.latest_date}`);
    });
    
    // Check latest stock for each product
    const [latestStocks] = await connection.execute(`
      SELECT i1.product_id, i1.current_stock, i1.transaction_date, i1.stock_in, i1.stock_out, i1.reason
      FROM inventory i1
      INNER JOIN (
        SELECT product_id, MAX(transaction_date) as max_date
        FROM inventory
        GROUP BY product_id
      ) i2 ON i1.product_id = i2.product_id AND i1.transaction_date = i2.max_date
      ORDER BY i1.product_id
      LIMIT 10
    `);
    console.log('\n📈 Latest Stock per Product:');
    latestStocks.forEach(row => {
      console.log(`Product ${row.product_id}: ${row.current_stock} units (Last ${row.reason || 'N/A'} ${row.stock_in || row.stock_out || 'N/A'} on ${row.transaction_date})`);
    });
    
    await connection.end();
    console.log('\n✅ Check complete');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkInventoryStructure();