const { executeQuery } = require('../config/database');
const cron = require('node-cron');

/**
 * Auto-cancel reservations that are past their pickup time and unpaid
 */
const autoCancelExpiredReservations = async () => {
  try {
    console.log('Checking for expired reservations to auto-cancel...');
    
    // Get current date and time
    const now = new Date();
    const currentDateTime = now.toISOString().slice(0, 19).replace('T', ' ');
    
    // Query to find reservations that are:
    // 1. Past their pickup time (pickup_date < today OR pickup_date = today AND pickup_time < current time)
    // 2. Unpaid (payment_status = 'unpaid')
    // 3. Not already cancelled (status != 'cancelled')
    const query = `
      SELECT id, reservation_code, pickup_date, pickup_time, payment_status, status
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
      AND status != 'completed'
    `;
    
    const result = await executeQuery(query);
    
    if (!result.success) {
      console.error('Failed to fetch expired reservations:', result.error);
      return;
    }
    
    const expiredReservations = result.data;
    
    if (expiredReservations.length === 0) {
      console.log('No expired reservations found.');
      return;
    }
    
    console.log(`Found ${expiredReservations.length} expired reservations to cancel.`);
    
    // Update each expired reservation to cancelled status
    for (const reservation of expiredReservations) {
      try {
        const updateQuery = `
          UPDATE reservations 
          SET status = 'cancelled', 
              updated_at = NOW()
          WHERE id = ?
        `;
        
        const updateResult = await executeQuery(updateQuery, [reservation.id]);
        
        if (updateResult.success && updateResult.data.affectedRows > 0) {
          console.log(`Successfully auto-cancelled reservation ${reservation.reservation_code}`);
        } else {
          console.error(`Failed to auto-cancel reservation ${reservation.reservation_code}:`, updateResult.error);
        }
      } catch (error) {
        console.error(`Error updating reservation ${reservation.reservation_code}:`, error);
      }
    }
    
    console.log('Auto-cancellation process completed.');
    
  } catch (error) {
    console.error('Error in auto-cancel reservations process:', error);
  }
};

/**
 * Schedule the auto-cancellation task to run every 5 minutes
 */
const scheduleAutoCancellation = () => {
  // Run every 5 minutes: */5 * * * *
  cron.schedule('*/5 * * * *', autoCancelExpiredReservations, {
    timezone: 'Asia/Manila' // Set to Philippine timezone
  });
  
  console.log('Auto-cancellation task scheduled to run every 5 minutes (Asia/Manila timezone)');
  
  // Run immediately on startup for testing
  setTimeout(() => {
    console.log('Running initial auto-cancellation check...');
    autoCancelExpiredReservations();
  }, 5000); // Wait 5 seconds after startup
};

module.exports = {
  autoCancelExpiredReservations,
  scheduleAutoCancellation
};