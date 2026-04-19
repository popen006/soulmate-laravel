const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'soulmate_korean_food_mart',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Data generators
const firstNames = [
  'Juan', 'Maria', 'Jose', 'Ana', 'Pedro', 'Sofia', 'Luis', 'Elena', 'Carlos', 'Rosa',
  'Miguel', 'Carmen', 'Antonio', 'Lucia', 'Francisco', 'Teresa', 'Rafael', 'Isabel',
  'Manuel', 'Josefa', 'Angel', 'Antonia', 'Javier', 'Dolores', 'Alberto', 'Concepcion',
  'Ricardo', 'Mercedes', 'Fernando', 'Pilar', 'Alejandro', 'Rocio', 'Sergio', 'Cristina',
  'Adrian', 'Beatriz', 'Daniel', 'Laura', 'Pablo', 'Marta', 'David', 'Sara', 'Alvaro',
  'Irene', 'Jorge', 'Eva', 'Ruben', 'Nuria', 'Victor', 'Silvia'
];

const lastNames = [
  'Dela Cruz', 'Santos', 'Reyes', 'Lopez', 'Villanueva', 'Ramos', 'Mendoza', 'Bautista',
  'Cruz', 'Garcia', 'Rodriguez', 'Martinez', 'Hernandez', 'Perez', 'Gonzalez', 'Sanchez',
  'Ramirez', 'Torres', 'Flores', 'Rivera', 'Gomez', 'Diaz', 'Morales', 'Jimenez', 'Ruiz',
  'Vasquez', 'Castillo', 'Ortiz', 'Romero', 'Navarro', 'Gutierrez', 'Aguilar', 'Mendez',
  'Silva', 'Cortez', 'Rojas', 'Leon', 'Aguirre', 'Vega', 'Estrada', 'Contreras', 'Juarez',
  'Guerrero', 'Medina', 'Salazar', 'Reyna', 'Marquez', 'Campos', 'Luna', 'Calderon'
];

const cities = [
  'Daet', 'Mercedes', 'San Lorenzo Ruiz', 'Vinzons', 'Labo', 'Paracale', 'Basud',
  'Jose Panganiban', 'Santa Elena', 'Talisay', 'Capalonga', 'San Jose', 'Bagong Silang',
  'Mampurog', 'Kabatuhan', 'Awitan', 'Tulay na Lupa', 'Mangcayo', 'San Isidro', 'Poblacion'
];

const barangays = [
  'Brgy. Poblacion', 'Brgy. San Isidro', 'Brgy. Mangcayo', 'Brgy. Tulay na Lupa',
  'Brgy. Awitan', 'Brgy. Mampurog', 'Brgy. Bagong Silang', 'Brgy. Kabatuhan',
  'Brgy. San Jose', 'Brgy. Calabaca'
];

const provinces = ['Camarines Norte', 'Camarines Sur', 'Albay', 'Sorsogon', 'Catanduanes', 'Masbate', 'Samar'];

const roles = ['admin', 'staff', 'superadmin'];
const statuses = ['active', 'inactive'];
const genders = ['Male', 'Female'];
const remarksList = [
  'Handles sales and inventory',
  'Manages orders and reservations',
  'Inventory and product updates',
  'Customer support specialist',
  'System administrator',
  'Finance and accounting',
  'Marketing coordinator',
  'Operations manager',
  'Quality assurance',
  'Technical support',
  'HR and administration',
  'Logistics coordinator',
  'Content manager',
  'Data analyst',
  'Project coordinator'
];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generatePhoneNumber(index) {
  const prefixes = ['0917', '0918', '0919', '0920', '0921', '0922', '0923', '0924', '0925', '0926', '0927', '0928', '0929', '0930'];
  const prefix = randomElement(prefixes);
  const suffix = String(1000000 + index).slice(-7);
  return prefix + suffix;
}

function generateEmail(username) {
  const domains = ['@soulmate.com', '@soulmatemart.com', '@koreanfood.com', '@mart.com', '@admin.com'];
  return username.toLowerCase().replace(/\s+/g, '.') + randomElement(domains);
}

function generateAddress() {
  const brgy = randomElement(barangays);
  const city = randomElement(cities);
  const province = randomElement(provinces);
  const street = randomInt(1, 999) + ' ' + randomElement(['Rizal', 'Bonifacio', 'Mabini', 'Del Pilar', 'Aguinaldo', 'Luna', 'Sikaton']) + ' St.';
  return `${street}, ${brgy}, ${city}, ${province}`;
}

function generateBirthdate() {
  const year = randomInt(1970, 2005);
  const month = String(randomInt(1, 12)).padStart(2, '0');
  const day = String(randomInt(1, 28)).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function generateDateCreated() {
  const year = randomInt(2024, 2026);
  const month = String(randomInt(1, 12)).padStart(2, '0');
  const day = String(randomInt(1, 28)).padStart(2, '0');
  const hour = String(randomInt(0, 23)).padStart(2, '0');
  const minute = String(randomInt(0, 59)).padStart(2, '0');
  const second = String(randomInt(0, 59)).padStart(2, '0');
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}

async function bulkInsertAdmin() {
  let connection;
  
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to database');

    // Get current max admin_id
    const [rows] = await connection.query('SELECT MAX(admin_id) as max_id FROM admin');
    const startId = (rows[0].max_id || 3) + 1;
    console.log(`📝 Starting from admin_id: ${startId}`);

    const totalRecords = 10000;
    const batchSize = 500;
    let insertedCount = 0;

    console.log(`🚀 Inserting ${totalRecords} admin records...`);

    for (let batch = 0; batch < totalRecords; batch += batchSize) {
      const values = [];
      
      for (let i = 0; i < Math.min(batchSize, totalRecords - batch); i++) {
        const currentId = startId + batch + i;
        const firstName = randomElement(firstNames);
        const lastName = randomElement(lastNames);
        const fullName = `${firstName} ${lastName}`;
        const username = `admin${String(currentId).padStart(5, '0')}`;
        const password = 'admin123'; // Default password for all test admins
        const role = randomElement(roles);
        const email = generateEmail(username);
        const phone = generatePhoneNumber(currentId);
        const address = generateAddress();
        const status = randomElement(statuses);
        const dateCreated = generateDateCreated();
        const lastLogin = Math.random() > 0.3 ? generateDateCreated() : null;
        const gender = randomElement(genders);
        const birthdate = generateBirthdate();
        const createdBy = randomInt(1, 3); // Reference existing admins
        const remarks = randomElement(remarksList);

        values.push([
          currentId,
          fullName,
          username,
          password,
          role,
          email,
          phone,
          address,
          status,
          dateCreated,
          lastLogin,
          gender,
          birthdate,
          createdBy,
          remarks
        ]);
      }

      // Insert batch
      const sql = `INSERT INTO admin (admin_id, full_name, username, password, role, email, phone, address, status, date_created, last_login, gender, birthdate, created_by, remarks) VALUES ?`;
      await connection.query(sql, [values]);
      
      insertedCount += values.length;
      console.log(`📊 Progress: ${insertedCount}/${totalRecords} records inserted (${Math.round((insertedCount/totalRecords)*100)}%)`);
    }

    // Verify the count
    const [countRows] = await connection.query('SELECT COUNT(*) as total FROM admin');
    console.log(`✅ Total admin records in database: ${countRows[0].total}`);

    // Show sample records
    const [sampleRows] = await connection.query('SELECT admin_id, full_name, username, role, email, status FROM admin ORDER BY admin_id DESC LIMIT 5');
    console.log('\n📋 Sample of recently inserted records:');
    console.table(sampleRows);

    console.log(`\n🎉 Successfully inserted ${totalRecords} admin records!`);

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.code === 'ER_DUP_ENTRY') {
      console.log('💡 Some records may have duplicate entries. Consider clearing the table first.');
    }
    throw error;
  } finally {
    if (connection) {
      await connection.end();
      console.log('✅ Database connection closed');
    }
  }
}

// Run the script
bulkInsertAdmin().catch(console.error);