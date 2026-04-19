/**
 * Test script to verify auto-cancellation functionality
 * This script simulates expired reservations and tests the cancellation logic
 */

const { executeQuery, pool } = require('./config/database');

async function testAutoCancel() {
  console.log('=== Testing Auto-Cancellation Functionality ===\n');
  
  try {
    // First, check current reservations
    console.log('1. Checking current reservations...');
    const currentReservations = await executeQuery(
      `SELECT id, reservation_code, pickup_date, pickup_time, payment_status, status 
       FROM reservations 
       ORDER BY pickup_date DESC, pickup_time DESC 
       LIMIT 10`
    );
    
    console.log('Current reservations:');
    currentReservations.data.forEach(r => {
      console.log(`  - ${r.reservation_code}: ${r.pickup_date} ${r.pickup_time} | Payment: ${r.payment_status} | Status: ${r.status}`);
    });
    
    // Insert a test reservation with past date and unpaid status
    console.log('\n2. Creating test expired reservation...');
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    const testResult = await executeQuery(
      `INSERT INTO reservations (reservation_code, customer_name, contact_number, email, pickup_date, pickup_time, status, payment_status, total_amount, customer_id) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['TEST001', 'Test User', '09123456789', 'test@example.com', yesterdayStr, '09:00:00', 'pending', 'unpaid', 0, null]
    );
    
    if (testResult.success) {
      console.log('✓ Test reservation created with ID:', testResult.data.insertId);
    }
    
    // Now run the auto-cancel logic
    console.log('\n3. Running auto-cancellation check...');
    const expiredReservations = await executeQuery(
      `SELECT id, reservation_code, pickup_date, pickup_time, payment_status, status
       FROM reservations 
       WHERE (
         pickup_date < CURDATE() 
         OR (
           pickup_date = CURDATE() 
           AND pickup_time < CURTIME()
         )
       )
       AND payment_status = 'unpaid'
       AND status != 'cancelled'
       AND status != 'completed'`
    );
    
    console.log(`Found ${expiredReservations.data.length} expired reservations to cancel:`);
    expiredReservations.data.forEach(r => {
      console.log(`  - ${r.reservation_code}: ${r.pickup_date} ${r.pickup_time} (Current status: ${r.status})`);
    });
    
    // Cancel the expired reservations
    if (expiredReservations.data.length > 0) {
      console.log('\n4. Cancelling expired reservations...');
      for (const reservation of expiredReservations.data) {
        const updateResult = await executeQuery(
          `UPDATE reservations SET status = 'cancelled', updated_at = NOW() WHERE id = ?`,
          [reservation.id]
        );
        
        if (updateResult.success && updateResult.data.affectedRows > 0) {
          console.log(`✓ Cancelled reservation ${reservation.reservation_code}`);
        }
      }
    }
    
    // Verify the cancellation
    console.log('\n5. Verifying cancellation...');
    const verifyResult = await executeQuery(
      `SELECT id, reservation_code, status FROM reservations WHERE reservation_code = 'TEST001'`
    );
    
    if (verifyResult.data.length > 0) {
      const updatedReservation = verifyResult.data[0];
      if (updatedReservation.status === 'cancelled') {
        console.log(`✓ Reservation ${updatedReservation.reservation_code} is now cancelled!`);
      } else {
        console.log(`✗ Reservation status is: ${updatedReservation.status} (expected: cancelled)`);
      }
    }
    
    console.log('\n=== Test Completed ===');
    
  } catch (error) {
    console.error('Error during test:', error);
  } finally {
    // Close connection
    if (pool) {
      pool.end();
    }
  }
}

// Run the test
testAutoCancel();