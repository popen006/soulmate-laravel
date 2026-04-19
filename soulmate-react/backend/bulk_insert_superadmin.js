const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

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

const firstNames = [
  'Juan', 'Maria', 'Pedro', 'Ana', 'Jose', 'Rosa', 'Carlos', 'Elena', 'Miguel', 'Luz',
  'Antonio', 'Teresa', 'Francisco', 'Carmen', 'Rafael', 'Soledad', 'Luis', 'Gloria', 
  'Manuel', 'Concepcion', 'Angel', 'Mercedes', 'Ramon', 'Esperanza', 'Alberto', 'Pilar',
  'Fernando', 'Isabel', 'Ricardo', 'Dolores', 'Eduardo', 'Cristina', 'Alejandro', 'Laura',
  'Javier', 'Sara', 'Pablo', 'Marta', 'Sergio', 'Beatriz', 'Adrian', 'Silvia', 'Daniel',
  'Patricia', 'David', 'Monica', 'Ruben', 'Vanessa', 'Oscar', 'Raquel'
];

const lastNames = [
  'Santos', 'Reyes', 'Cruz', 'Bautista', 'Garcia', 'Ramos', 'Mendoza', 'Flores',
  'Vasquez', 'Castillo', 'Jimenez', 'Ruiz', 'Hernandez', 'Gonzalez', 'Rodriguez',
  'Lopez', 'Martinez', 'Perez', 'Sanchez', 'Romero', 'Diaz', 'Torres', 'Vargas',
  'Morales', 'Ortiz', 'Castro', 'Delgado', 'Guerrero', 'Medina', 'Aguilar',
  'Estrada', 'Contreras', 'Cortez', 'Flores', 'Leon', 'Mendez', 'Navarro',
  'Gomez', 'Silva', 'Nunez', 'Ibarra', 'Pacheco', 'Rivas', 'Soto', 'Vega'
];

const addresses = [
  'Brgy. Poblacion, Mercedes, Camarines Norte',
  'Brgy. San Isidro, San Lorenzo Ruiz, Camarines Norte',
  'Brgy. Mangcayo, Vinzons, Camarines Norte',
  'Brgy. Tulay na Lupa, Labo, Camarines Norte',
  'Brgy. Awitan, Paracale, Camarines Norte',
  'Brgy. Mampurog, Basud, Camarines Norte',
  'Brgy. Bagong Silang, Jose Panganiban, Camarines Norte',
  'Brgy. Kabatuhan, Santa Elena, Camarines Norte',
  'Brgy. San Jose, Talisay, Camarines Norte',
  'Brgy. Calabaca, Capalonga, Camarines Norte',
  'Brgy. Danlim, Labo, Camarines Norte',
  'Brgy. Sto. Niño, Labo, Camarines Norte',
  'Brgy. Pamatiagan, Mercedes, Camarines Norte',
  'Brgy. Magong, Santa Elena, Camarines Norte',
  'Brgy. Tigbinan, Jose Panganiban, Camarines Norte',
  'Brgy. Catabaguhan, Basud, Camarines Norte',
  'Brgy. Hinampacan, Mercedes, Camarines Norte',
  'Brgy. Laniton, Paracale, Camarines Norte',
  'Brgy. P. Sanchez, Paracale, Camarines Norte',
  'Brgy. Sto. Cristo, Labo, Camarines Norte'
];

const remarks = [
  'System administrator',
  'Database manager',
  'Security officer',
  'Operations supervisor',
  'Technical support',
  'Content manager',
  'Quality assurance',
  'System analyst',
  'Network administrator',
  'Data analyst',
  'IT coordinator',
  'Project manager',
  'Service desk',
  'Infrastructure lead',
  'Application support'
];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generatePhone(index) {
  const prefixes = ['0917', '0918', '0919', '0920', '0921', '0922', '0923', '0924', '0925', '0926', '0927', '0928', '0929', '0930'];
  const prefix = randomItem(prefixes);
  const number = String(index + 1000000).slice(-7);
  return prefix + number;
}

function generateDate(start, end) {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

function generateBirthdate() {
  const year = randomInt(1980, 2005);
  const month = String(randomInt(1, 12)).padStart(2, '0');
  const day = String(randomInt(1, 28)).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

async function bulkInsertSuperAdmin(count = 10000) {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to database');

    // Get current max superadmin_id
    const [rows] = await connection.query('SELECT MAX(superadmin_id) as max_id FROM superadmin');
    const startId = (rows[0].max_id || 1) + 1;
    console.log(`📝 Starting from ID: ${startId}`);

    const values = [];
    const batchSize = 1000;
    
    for (let i = 0; i < count; i++) {
      const id = startId + i;
      const firstName = randomItem(firstNames);
      const lastName = randomItem(lastNames);
      const fullName = `${firstName} ${lastName}`;
      const username = `superadmin${id}`;
      const password = 'super123'; // Default password
      const role = 'superadmin';
      const email = `superadmin${id}@soulmate.com`;
      const phone = generatePhone(id);
      const address = randomItem(addresses);
      const status = randomItem(['active', 'active', 'active', 'inactive']); // Mostly active
      const dateCreated = generateDate(new Date(2024, 0, 1), new Date());
      const lastLogin = Math.random() > 0.3 ? generateDate(new Date(2024, 0, 1), new Date()) : null;
      const gender = randomItem(['Male', 'Female']);
      const birthdate = generateBirthdate();
      const createdBy = 0;
      const remark = randomItem(remarks);

      values.push([
        id, fullName, username, password, role, email, phone, address,
        status, dateCreated, lastLogin, gender, birthdate, createdBy, remark
      ]);

      // Insert in batches
      if ((i + 1) % batchSize === 0) {
        await connection.query(
          'INSERT INTO superadmin (superadmin_id, full_name, username, password, role, email, phone, address, status, date_created, last_login, gender, birthdate, created_by, remarks) VALUES ?',
          [values]
        );
        console.log(`✅ Inserted ${i + 1} records...`);
        values.length = 0; // Clear array
      }
    }

    // Insert remaining records
    if (values.length > 0) {
      await connection.query(
        'INSERT INTO superadmin (superadmin_id, full_name, username, password, role, email, phone, address, status, date_created, last_login, gender, birthdate, created_by, remarks) VALUES ?',
        [values]
      );
    }

    console.log(`🎉 Successfully inserted ${count} superadmin records!`);

    // Verify count
    const [countResult] = await connection.query('SELECT COUNT(*) as total FROM superadmin');
    console.log(`📊 Total superadmin records now: ${countResult[0].total}`);

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.code === 'ER_DUP_ENTRY') {
      console.log('💡 Some records may already exist with duplicate usernames');
    }
  } finally {
    if (connection) {
      await connection.end();
      console.log('✅ Connection closed');
    }
  }
}

// Run the bulk insert
bulkInsertSuperAdmin(10000);