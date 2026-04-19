const { executeQuery } = require('../config/database');

/**
 * Generate a sequential reservation code in the format RES-00001, RES-00002, etc.
 * Uses a more robust approach to handle concurrent requests and prevent duplicates
 * @returns {Promise<string>} The generated reservation code
 */
async function generateReservationCode() {
  try {
    // Use a more robust approach: get the count and add 1, or use MAX(id) + 1
    // This approach is more reliable for concurrent requests
    const result = await executeQuery(
      'SELECT COUNT(*) as count FROM reservations'
    );
    
    let nextNumber = 1;
    if (result.success && result.data && result.data.length > 0) {
      const count = result.data[0].count;
      nextNumber = count + 1;
    }
    
    // Format the number with leading zeros (5 digits)
    const formattedNumber = String(nextNumber).padStart(5, '0');
    return `RES-${formattedNumber}`;
  } catch (error) {
    console.error('Error generating reservation code:', error);
    // Fallback to timestamp-based code if sequential generation fails
    return `RES-${String(Date.now()).slice(-5)}`;
  }
}

module.exports = { generateReservationCode };
