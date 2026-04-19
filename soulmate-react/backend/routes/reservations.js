const express = require('express');
const { executeQuery } = require('../config/database');
const { generateReservationCode } = require('../utils/reservationCodeGenerator');
const router = express.Router();

// Create a new reservation with details
router.post('/', async (req, res) => {
  try {
    const {
      pickupDate,
      pickupTime,
      contactNumber,
      specialInstructions,
      customerId,
      userName,
      userEmail,
      orderItems,
      totalAmount,
      status = 'pending'
    } = req.body;

    // Validate required fields
    if (!pickupDate || !pickupTime || !contactNumber || !orderItems || !Array.isArray(orderItems) || orderItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: pickupDate, pickupTime, contactNumber, orderItems'
      });
    }

    // Generate sequential reservation code starting with 00001 format
    const reservationCode = await generateReservationCode();

    // Convert pickupTime from 12-hour format (e.g., "9:00 AM") to 24-hour format (e.g., "09:00:00")
    let pickupTime24Hour = pickupTime;
    if (pickupTime) {
      const timeMatch = pickupTime.match(/(\d+):(\d+)\s*(AM|PM)/i);
      if (timeMatch) {
        let hours = parseInt(timeMatch[1]);
        const minutes = timeMatch[2];
        const ampm = timeMatch[3].toUpperCase();
        
        if (ampm === 'AM' && hours === 12) {
          hours = 0;
        } else if (ampm === 'PM' && hours !== 12) {
          hours += 12;
        }
        
        pickupTime24Hour = `${hours.toString().padStart(2, '0')}:${minutes}:00`;
      }
    }

    // Check if order items exist and calculate product summary
    const hasProducts = orderItems && orderItems.length > 0;
    let productIds = '';
    let quantities = '';
    let totalQuantity = 0;
    let totalSubtotal = 0;
    let avgPrice = 0;

    if (hasProducts) {
      productIds = orderItems.map(item => item.productId || item.product_id || item.id).join(',');
      quantities = orderItems.map(item => parseInt(item.quantity) || 0).join(',');
      totalQuantity = orderItems.reduce((sum, item) => sum + (parseInt(item.quantity) || 0), 0);
      totalSubtotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      avgPrice = totalQuantity > 0 ? totalSubtotal / totalQuantity : 0;
    }

    // Build dynamic insert query for reservations table
    // Include core fields plus product summary fields
    const fields = ['reservation_code', 'customer_name', 'contact_number', 'email', 'pickup_date', 'pickup_time', 'status', 'total_amount'];
    const values = [reservationCode, userName || 'Unknown', contactNumber, userEmail || '', pickupDate, pickupTime24Hour, status, totalAmount];
    
    // Add product summary fields if there are order items
    if (hasProducts) {
      fields.push('product_id', 'quantity', 'price', 'subtotal');
      values.push(productIds, quantities, avgPrice, totalSubtotal);
    }
    
    if (specialInstructions) {
      fields.push('remarks');
      values.push(specialInstructions);
    }

    if (customerId) {
      fields.push('customer_id');
      values.push(customerId);
    }

    const placeholders = fields.map(() => '?').join(', ');
    const fieldList = fields.join(', ');
    
    // Use connection directly for transaction control to avoid prepared statement issues
    const connection = await require('../config/database').pool.getConnection();
    
    try {
      // Start transaction
      await connection.beginTransaction();
      
      // Insert reservation
      const [reservationResult] = await connection.execute(
        `INSERT INTO reservations (${fieldList}) VALUES (${placeholders})`,
        values
      );

      if (!reservationResult || reservationResult.affectedRows === 0) {
        throw new Error('Failed to insert reservation');
      }

      // Get the last inserted reservation ID
      const [lastInsertResult] = await connection.execute('SELECT LAST_INSERT_ID() as id');
      const reservationId = lastInsertResult[0].id;

      // Insert reservation details (ensure this table is populated)
      if (hasProducts && orderItems && orderItems.length > 0) {
        const detailValues = [];
        const detailPlaceholders = [];
        
        for (const item of orderItems) {
          // Ensure we use the correct product_id from products table
          const productId = item.productId || item.product_id || item.id;
          const subtotal = item.price * item.quantity;
          detailValues.push(
            reservationId,
            customerId || null, // customer_id for filtering
            productId,
            item.quantity,
            item.price,
            subtotal,
            0, // discount
            0, // tax
            'pending', // status
            item.remarks || null
          );
          detailPlaceholders.push('(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        }

        if (detailValues.length > 0) {
          try {
            const [detailsResult] = await connection.execute(
              `INSERT INTO reservation_details (reservation_id, customer_id, product_id, quantity, price, subtotal, discount, tax, status, remarks) 
               VALUES ${detailPlaceholders.join(', ')}`,
              detailValues
            );
            
            if (!detailsResult || detailsResult.affectedRows === 0) {
              console.warn('Warning: Failed to insert some reservation details');
            }
          } catch (detailsError) {
            console.error('Critical error inserting reservation details:', detailsError.message);
            // Don't throw error here to avoid breaking the main reservation creation
            // But log it for debugging
          }
        }
      }

      // Commit transaction
      await connection.commit();

      res.status(201).json({
        success: true,
        message: 'Reservation created successfully',
        id: reservationId,
        reservationCode: reservationCode,
        data: {
          id: reservationId,
          reservation_code: reservationCode,
          customer_name: userName || userEmail || 'Unknown',
          contact_number: contactNumber,
          email: userEmail,
          pickup_date: pickupDate,
          pickup_time: pickupTime,
          status: status,
          total_amount: totalAmount,
          customer_id: customerId || null,
          remarks: specialInstructions || null
        }
      });

    } catch (transactionError) {
      // Rollback transaction on error
      await connection.rollback();
      throw transactionError;
    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('Reservation creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create reservation',
      error: error.message
    });
  }
});

// Get reservations for a specific customer with details
router.get('/customer/:customerId', async (req, res) => {
  try {
    const { customerId } = req.params;
    
    const reservationsResult = await executeQuery(
      `SELECT r.*, rd.detail_id, rd.product_id, rd.quantity, rd.price, rd.subtotal, rd.status as detail_status, rd.remarks as detail_remarks,
              p.product_name, p.category_id, c.category_name
       FROM reservations r 
       LEFT JOIN reservation_details rd ON r.id = rd.reservation_id 
       LEFT JOIN products p ON rd.product_id = p.product_id
       LEFT JOIN category c ON p.category_id = c.category_id
       WHERE r.customer_id = ? 
       ORDER BY r.created_at DESC`,
      [customerId]
    );

    if (!reservationsResult.success) {
      throw new Error(`Failed to fetch reservations: ${reservationsResult.error}`);
    }

    // Group details by reservation
    const reservationsMap = new Map();
    reservationsResult.data.forEach(row => {
      if (!reservationsMap.has(row.id)) {
        reservationsMap.set(row.id, {
          id: row.id,
          reservation_code: row.reservation_code,
          customer_name: row.customer_name,
          contact_number: row.contact_number,
          email: row.email,
          pickup_date: row.pickup_date,
          pickup_time: row.pickup_time,
          status: row.status,
          payment_status: row.payment_status || 'unpaid',
          total_amount: row.total_amount,
          customer_id: row.customer_id,
          remarks: row.remarks,
          created_at: row.created_at,
          updated_at: row.updated_at,
          details: []
        });
      }
      
      if (row.detail_id) {
        reservationsMap.get(row.id).details.push({
          detail_id: row.detail_id,
          product_id: row.product_id,
          product_name: row.product_name,
          category_name: row.category_name,
          quantity: row.quantity,
          price: row.price,
          subtotal: row.subtotal,
          status: row.detail_status,
          remarks: row.detail_remarks
        });
      }
    });

    const reservations = Array.from(reservationsMap.values());

    res.json({
      success: true,
      customerId: customerId,
      reservations: reservations
    });

  } catch (error) {
    console.error('Get reservations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reservations',
      error: error.message
    });
  }
});

// Get all reservations (admin)
router.get('/', async (req, res) => {
  try {
    // Try to join with users table, but handle if it doesn't exist
    let reservationsResult;
    try {
      reservationsResult = await executeQuery(
        `SELECT r.*, u.name as user_display_name, u.email as user_email
         FROM reservations r 
         LEFT JOIN users u ON r.user_id = u.id 
         ORDER BY r.created_at DESC`
      );
      
      if (!reservationsResult.success) {
        throw new Error(reservationsResult.error);
      }
    } catch (joinError) {
      // If users table doesn't exist or join fails, just get reservations
      reservationsResult = await executeQuery(
        'SELECT * FROM reservations ORDER BY created_at DESC'
      );
      
      if (!reservationsResult.success) {
        throw new Error(`Failed to fetch reservations: ${reservationsResult.error}`);
      }
    }

    res.json({
      success: true,
      reservations: reservationsResult.data
    });

  } catch (error) {
    console.error('Get all reservations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reservations',
      error: error.message
    });
  }
});

// Update reservation status
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const result = await executeQuery(
      'UPDATE reservations SET status = ?, updated_at = NOW() WHERE id = ?',
      [status, id]
    );

    if (!result.success) {
      throw new Error(`Failed to update reservation: ${result.error}`);
    }

    if (result.data.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    res.json({
      success: true,
      message: 'Reservation status updated successfully'
    });

  } catch (error) {
    console.error('Update reservation status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update reservation status',
      error: error.message
    });
  }
});

// Mark reservation as paid (updates both payment_status and status)
router.put('/:id/pay', async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentMethod, transactionRef } = req.body;

    // Start transaction to ensure data consistency
    const connection = await require('../config/database').pool.getConnection();
    
    try {
      await connection.beginTransaction();

      // First, get the reservation details
      const [reservationRows] = await connection.execute(
        'SELECT * FROM reservations WHERE id = ?',
        [id]
      );

      if (reservationRows.length === 0) {
        await connection.rollback();
        return res.status(404).json({
          success: false,
          message: 'Reservation not found'
        });
      }

      const reservation = reservationRows[0];

      // Check if already paid
      if (reservation.payment_status === 'paid') {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: 'Reservation is already paid'
        });
      }

      // Update reservation payment status and overall status
      const [updateResult] = await connection.execute(
        'UPDATE reservations SET payment_status = "paid", status = "completed", updated_at = NOW() WHERE id = ?',
        [id]
      );

      // Create a transaction record for this payment
      const [transactionResult] = await connection.execute(
        'INSERT INTO transactions (customer_id, payment_method, total_amount, remarks, transaction_date) VALUES (?, ?, ?, ?, NOW())',
        [
          reservation.customer_id || null,
          paymentMethod || 'cash',
          reservation.total_amount,
          transactionRef || `Payment for reservation #${reservation.reservation_code}`
        ]
      );

      await connection.commit();

      res.json({
        success: true,
        message: 'Reservation marked as paid successfully',
        data: {
          reservation_id: id,
          transaction_id: transactionResult.insertId,
          payment_status: 'paid',
          status: 'completed'
        }
      });

    } catch (transactionError) {
      await connection.rollback();
      throw transactionError;
    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('Mark reservation as paid error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark reservation as paid',
      error: error.message
    });
  }
});

// Get reservation details by reservation ID
router.get('/:id/details', async (req, res) => {
  try {
    const { id } = req.params;
    
    const detailsResult = await executeQuery(
      `SELECT rd.*, p.product_name
       FROM reservation_details rd 
       LEFT JOIN products p ON rd.product_id = p.product_id
       WHERE rd.reservation_id = ? 
       ORDER BY rd.detail_id`,
      [id]
    );

    if (!detailsResult.success) {
      throw new Error(`Failed to fetch reservation details: ${detailsResult.error}`);
    }

    res.json({
      success: true,
      reservationId: id,
      details: detailsResult.data
    });

  } catch (error) {
    console.error('Get reservation details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reservation details',
      error: error.message
    });
  }
});

// Delete reservation
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await executeQuery(
      'DELETE FROM reservations WHERE id = ?',
      [id]
    );

    if (!result.success) {
      throw new Error(`Failed to delete reservation: ${result.error}`);
    }

    if (result.data.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    res.json({
      success: true,
      message: 'Reservation deleted successfully'
    });

  } catch (error) {
    console.error('Delete reservation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete reservation',
      error: error.message
    });
  }
});

module.exports = router;