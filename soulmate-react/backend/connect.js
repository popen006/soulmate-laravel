const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Database configuration from .env
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'soulmate_korean_food_mart'
};

async function connectToDatabase() {
  try {
    console.log('🔌 Connecting to database...');
    console.log(`📍 Host: ${dbConfig.host}:${dbConfig.port}`);
    console.log(`🏠 Database: ${dbConfig.database}`);
    console.log(`👤 User: ${dbConfig.user}`);
    
    // Create connection
    const connection = await mysql.createConnection(dbConfig);
    
    console.log('✅ Successfully connected to MySQL database!');
    
    // Test the connection with a simple query
    const [rows] = await connection.execute('SELECT 1 as test');
    console.log('🧪 Database test query successful:', rows[0]);
    
    // Get database info
    const [info] = await connection.execute('SELECT VERSION() as version, DATABASE() as database_name');
    console.log('📊 Database Info:', info[0]);
    
    // Close connection
    await connection.end();
    console.log('👋 Connection closed');
    
    return true;
    
  } catch (error) {
    console.error('❌ Database connection failed:');
    console.error('   Error:', error.message);
    console.error('   Code:', error.code);
    console.error('   errno:', error.errno);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('   🔑 Check your username and password in .env file');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('   🗃️ Database does not exist. You may need to create it first.');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('   🌐 MySQL server is not running or not accessible');
    }
    
    return false;
  }
}

// Run the connection test
connectToDatabase().then(success => {
  if (success) {
    console.log('\n🎉 Database connection test completed successfully!');
  } else {
    console.log('\n💥 Database connection test failed!');
    process.exit(1);
  }
});