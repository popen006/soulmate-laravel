const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'soulmate_korean_food_mart'
};

async function checkInventory() {
  const connection = await mysql.createConnection(dbConfig);
  
  try {
    console.log('=== Inventory Data Check ===\n');
    
    // Get all inventory records
    const [inventory] = await connection.execute('SELECT * FROM inventory ORDER BY product_id, transaction_date DESC');
    console.log(`Found ${inventory.length} inventory records\n`);
    
    // Get latest inventory for each product
    const [latestInventory] = await connection.execute(`
      SELECT i.product_id, i.current_stock, i.transaction_date, p.product_name
      FROM inventory i
      INNER JOIN products p ON i.product_id = p.product_id
      WHERE i.transaction_date = (
        SELECT MAX(transaction_date) 
        FROM inventory 
        WHERE product_id = i.product_id
      )
      ORDER BY i.product_id
    `);
    
    console.log('=== Latest Inventory by Product ===');
    for (const record of latestInventory) {
      console.log(`Product ${record.product_id}: ${record.product_name} - Stock: ${record.current_stock} (as of ${record.transaction_date})`);
    }
    
    // Check specific products mentioned
    console.log('\n=== Specific Product Checks ===');
    const bambooMat = latestInventory.find(r => r.product_name.toLowerCase().includes('bamboo'));
    if (bambooMat) {
      console.log(`Bamboo Sushi Rolling Mat: ${bambooMat.current_stock} (should be 93)`);
    }
    
    // Check if any products have 100 stock
    const productsWith100Stock = latestInventory.filter(r => r.current_stock === 100);
    console.log(`\nProducts with 100 stock: ${productsWith100Stock.length}`);
    
    // Check products table stock for comparison
    console.log('\n=== Products Table Stock (for comparison) ===');
    const [products] = await connection.execute('SELECT product_id, product_name, stock FROM products ORDER BY product_id');
    for (const product of products) {
      const inventoryRecord = latestInventory.find(r => r.product_id === product.product_id);
      const inventoryStock = inventoryRecord ? inventoryRecord.current_stock : 'N/A';
      console.log(`Product ${product.product_id}: ${product.product_name} - Products Table: ${product.stock}, Inventory: ${inventoryStock}`);
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await connection.end();
  }
}

checkInventory().catch(console.error);