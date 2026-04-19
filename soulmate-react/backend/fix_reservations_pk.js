const mysql = require('mysql2/promise');

(async () => {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'soulmate_korean_food_mart'
    });

    // Check current table structure
    const [columns] = await connection.query('DESCRIBE reservations');
    console.log('Current structure:');
    console.log(columns.map(r => r.Field + ' (' + r.Type + ') Key: ' + r.Key + ' Extra: ' + r.Extra).join('\n'));

    // Check if user_id is auto_increment
    const user_id_col = columns.find(c => c.Field === 'user_id');
    console.log('\nuser_id column info:', user_id_col);

    if (user_id_col && user_id_col.Extra.includes('auto_increment')) {
      // user_id is auto_increment, just rename it to id
      await connection.query('ALTER TABLE reservations CHANGE user_id id INT(11) NOT NULL AUTO_INCREMENT');
      console.log('✅ Renamed user_id to id (keeping auto_increment)');
    } else {
      // user_id is not auto_increment, just rename it
      await connection.query('ALTER TABLE reservations CHANGE user_id id INT(11) NOT NULL');
      console.log('✅ Renamed user_id to id');
    }

    // Verify the change
    const [rows] = await connection.query('DESCRIBE reservations');
    console.log('\nUpdated reservations table structure:');
    console.log(rows.map(r => r.Field + ' (' + r.Type + ') Key: ' + r.Key + ' Extra: ' + r.Extra).join('\n'));
    
    await connection.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
})();