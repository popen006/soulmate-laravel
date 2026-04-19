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
  'Irene', 'Jorge', 'Eva', 'Ruben', 'Nuria', 'Victor', 'Silvia',
  'Mark', 'Grace', 'Christian', 'Karla', 'Joseph', 'Liza', 'Michael', 'Jennifer',
  'Robert', 'Linda', 'William', 'Elizabeth', 'James', 'Barbara', 'Richard', 'Susan',
  'Thomas', 'Jessica', 'Charles', 'Sarah', 'Christopher', 'Karen', 'Matthew', 'Nancy',
  'Anthony', 'Lisa', 'Donald', 'Betty', 'Steven', 'Margaret', 'Paul', 'Sandra',
  'Andrew', 'Ashley', 'Joshua', 'Dorothy', 'Kenneth', 'Kimberly', 'Kevin', 'Emily',
  'Brian', 'Donna', 'George', 'Michelle', 'Edward', 'Carol', 'Ronald', 'Amanda',
  'Timothy', 'Melissa', 'Jason', 'Deborah', 'Jeffrey', 'Stephanie', 'Ryan', 'Rebecca'
];

const lastNames = [
  'Dela Cruz', 'Santos', 'Reyes', 'Lopez', 'Villanueva', 'Ramos', 'Mendoza', 'Bautista',
  'Cruz', 'Garcia', 'Rodriguez', 'Martinez', 'Hernandez', 'Perez', 'Gonzalez', 'Sanchez',
  'Ramirez', 'Torres', 'Flores', 'Rivera', 'Gomez', 'Diaz', 'Morales', 'Jimenez', 'Ruiz',
  'Vasquez', 'Castillo', 'Ortiz', 'Romero', 'Navarro', 'Gutierrez', 'Aguilar', 'Mendez',
  'Silva', 'Cortez', 'Rojas', 'Leon', 'Aguirre', 'Vega', 'Estrada', 'Contreras', 'Juarez',
  'Guerrero', 'Medina', 'Salazar', 'Reyna', 'Marquez', 'Campos', 'Luna', 'Calderon',
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Miller', 'Davis', 'Wilson',
  'Moore', 'Taylor', 'Anderson', 'Thomas', 'Jackson', 'White', 'Harris', 'Martin',
  'Thompson', 'Young', 'King', 'Wright', 'Scott', 'Green', 'Adams', 'Baker',
  'Nelson', 'Hill', 'Ramirez', 'Campbell', 'Mitchell', 'Roberts', 'Carter', 'Phillips',
  'Evans', 'Turner', 'Torres', 'Parker', 'Collins', 'Edwards', 'Stewart', 'Morris'
];

const cities = [
  'Daet', 'Mercedes', 'San Lorenzo Ruiz', 'Vinzons', 'Labo', 'Paracale', 'Basud',
  'Jose Panganiban', 'Santa Elena', 'Talisay', 'Capalonga', 'San Jose', 'Bagong Silang',
  'Mampurog', 'Kabatuhan', 'Awitan', 'Tulay na Lupa', 'Mangcayo', 'San Isidro', 'Poblacion',
  'Naga City', 'Legazpi', 'Sorsogon', 'Virac', 'Masbate', 'Calbayog', 'Tacloban'
];

const barangays = [
  'Brgy. Poblacion', 'Brgy. San Isidro', 'Brgy. Mangcayo', 'Brgy. Tulay na Lupa',
  'Brgy. Awitan', 'Brgy. Mampurog', 'Brgy. Bagong Silang', 'Brgy. Kabatuhan',
  'Brgy. San Jose', 'Brgy. Calabaca', 'Brgy. Santa Cruz', 'Brgy. San Antonio',
  'Brgy. San Roque', 'Brgy. San Vicente', 'Brgy. Santo Niño', 'Brgy. Mabini'
];

const provinces = ['Camarines Norte', 'Camarines Sur', 'Albay', 'Sorsogon', 'Catanduanes', 'Masbate', 'Samar', 'Leyte'];

const streets = [
  'Rizal', 'Bonifacio', 'Mabini', 'Del Pilar', 'Aguinaldo', 'Luna', 'Sikaton',
  'Magsaysay', 'Quezon', 'Roxas', 'Osmeña', 'Marcos', 'Aquino', 'Macapagal',
  'Echegaray', 'Legazpi', 'Urdaneta', 'Salcedo', 'Ayala', 'Ramos'
];

const statuses = ['active', 'inactive'];
const genders = ['Male', 'Female'];

const remarksList = [
  'Walk-in customer',
  'Regular buyer',
  'Online order',
  'Loyal customer',
  'Bulk buyer',
  'Student',
  'Office nearby',
  'New customer',
  'Frequent buyer',
  'Tourist',
  'VIP customer',
  'Corporate client',
  'Referral customer',
  'Social media customer',
  'Promo customer',
  'Seasonal buyer',
  'Wholesale buyer',
  'Retail customer',
  'Premium member',
  'Loyalty program member'
];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generatePhoneNumber(index) {
  const prefixes = ['0917', '0918', '0919', '0920', '0921', '0922', '0923', '0924', '0925', '0926', '0927', '0928', '0929', '0930', '0931', '0932', '0933', '0934', '0935', '0936'];
  const prefix = randomElement(prefixes);
  const suffix = String(1000000 + index).slice(-7);
  return prefix + suffix;
}

function generateEmail(username, index) {
  const domains = ['@gmail.com', '@yahoo.com', '@outlook.com', '@hotmail.com', '@soulmate.com'];
  const cleanUsername = username.toLowerCase().replace(/\s+/g, '.');
  return cleanUsername + randomElement(domains);
}

function generateAddress() {
  const brgy = randomElement(barangays);
  const city = randomElement(cities);
  const province = randomElement(provinces);
  const street = randomInt(1, 999) + ' ' + randomElement(streets) + ' St.';
  return `${street}, ${brgy}, ${city}, ${province}`;
}

function generateBirthdate() {
  const year = randomInt(1970, 2006);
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

async function bulkInsertCustomers() {
  let connection;
  
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to database');

    // Get current max customer_id
    const [rows] = await connection.query('SELECT MAX(customer_id) as max_id FROM customers');
    const startId = (rows[0].max_id || 10) + 1;
    console.log(`📝 Starting from customer_id: ${startId}`);

    const totalRecords = 10000;
    const batchSize = 500;
    let insertedCount = 0;

    console.log(`🚀 Inserting ${totalRecords} customer records...`);

    for (let batch = 0; batch < totalRecords; batch += batchSize) {
      const values = [];
      
      for (let i = 0; i < Math.min(batchSize, totalRecords - batch); i++) {
        const currentId = startId + batch + i;
        const firstName = randomElement(firstNames);
        const lastName = randomElement(lastNames);
        const fullName = `${firstName} ${lastName}`;
        const username = `customer${String(currentId).padStart(5, '0')}`;
        const password = `hashed_pass_${String(currentId).padStart(3, '0')}`;
        const role = 'customer';
        const email = generateEmail(fullName, currentId);
        const phone = generatePhoneNumber(currentId);
        const address = generateAddress();
        const status = Math.random() > 0.1 ? 'active' : 'inactive'; // 90% active
        const dateCreated = generateDateCreated();
        const lastLogin = Math.random() > 0.4 ? generateDateCreated() : null; // 60% have last_login
        const gender = randomElement(genders);
        const birthdate = generateBirthdate();
        const createdBy = 0; // 0 for self-registered customers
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
      const sql = `INSERT INTO customers (customer_id, full_name, username, password, role, email, phone, address, status, date_created, last_login, gender, birthdate, created_by, remarks) VALUES ?`;
      await connection.query(sql, [values]);
      
      insertedCount += values.length;
      console.log(`📊 Progress: ${insertedCount}/${totalRecords} records inserted (${Math.round((insertedCount/totalRecords)*100)}%)`);
    }

    // Verify the count
    const [countRows] = await connection.query('SELECT COUNT(*) as total FROM customers');
    console.log(`✅ Total customer records in database: ${countRows[0].total}`);

    // Show sample records
    const [sampleRows] = await connection.query('SELECT customer_id, full_name, username, email, phone, status, gender FROM customers ORDER BY customer_id DESC LIMIT 5');
    console.log('\n📋 Sample of recently inserted records:');
    console.table(sampleRows);

    console.log(`\n🎉 Successfully inserted ${totalRecords} customer records!`);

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
bulkInsertCustomers().catch(console.error);