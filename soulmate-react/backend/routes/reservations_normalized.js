const express = require('express');
const { executeQuery } = require('../config/database');
const { generateReservationCode } = require('../utils/reservationCodeGenerator');
const router = express.Router();

// Create a new reservation with details (Normalized)
router.post('/', async (req, res) => {
  try {
    const {
      userId,
      customerId,
      customerName,
      contactNumber,
      email,
      pickupDate,
      pickupTime,
      status = 'pending',
      paymentStatus = 'unpaid',
      remarks,
      orderItems
    } = req.body;

    // Validate required fields
    if (!customerName || !contactNumber || !pickupDate || !pickupTime || !orderItems || !Array.isArray(orderItems) || orderItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: customerName, contactNumber, pickupDate, pickupTime, orderItems'
      });
    }

    // Generate sequential reservation code
    const reservationCode = await generateReservationCode();

    // Calculate total amount from order items
    const totalAmount = orderItems.reduce((sum, item) => {
      const subtotal = (item.price || 0) * (item.quantity || 0);
      return sum + subtotal;
    }, 0);

    // Use connection directly for transaction control
    const connection = await require('../config/database').pool.getConnection();
    
    try {
      // Start transaction
      await connection.beginTransaction();
      
      // Insert reservation
      const [reservationResult] = await connection.execute(
        `INSERT INTO reservations (
          user_id, customer_id, reservation_code, customer_name, contact_number, 
          email, pickup_date, pickup_time, status, total_amount, payment_status, remarks
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [userId, customerId, reservationCode, customerName, contactNumber, email, pickupDate, pickupTime, status, totalAmount, paymentStatus, remarks]
      );

      if (!reservationResult || reservationResult.affectedRows === 0) {
        throw new Error('Failed to insert reservation');
      }

      // Get the last inserted reservation ID
      const [lastInsertResult] = await connection.execute('SELECT LAST_INSERT_ID() as id');
      const reservationId = lastInsertResult[0].id;

      // Insert reservation details
      if (orderItems && orderItems.length > 0) {
        const detailValues = [];
        const detailPlaceholders = [];
        
        for (const item of orderItems) {
          const subtotal = (item.price || 0) * (item.quantity || 0);
          detailValues.push(
            reservationId,
            item.productId || item.product_id,
            item.quantity || 1,
            item.price || 0,
            subtotal,
            item.discount || 0,
            item.tax || 0,
            item.status || 'pending',
            item.remarks || null
          );
          detailPlaceholders.push('(?, ?, ?, ?, ?, ?, ?, ?, ?)');
        }

        if (detailValues.length > 0) {
          const [detailsResult] = await connection.execute(
            `INSERT INTO reservation_details (
              reservation_id, product_id, quantity, price, subtotal, discount, tax, status, remarks
            ) VALUES ${detailPlaceholders.join(', ')}`,
            detailValues
          );
          
          if (!detailsResult || detailsResult.affectedRows === 0) {
            throw new Error('Failed to insert reservation details');
          }
        }
      }

      // Commit transaction
      await connection.commit();

      // Return the created reservation with details
      const [createdReservation] = await connection.execute(
        `SELECT r.*, rd.detail_id, rd.product_id, rd.quantity, rd.price, rd.subtotal, rd.discount, rd.tax, rd.status as detail_status, rd.remarks as detail_remarks
         FROM reservations r 
         LEFT JOIN reservation_details rd ON r.id = rd.reservation_id 
         WHERE r.id = ?`,
        [reservationId]
      );

      // Group details by reservation
      const reservationMap = new Map();
      createdReservation.forEach(row => {
        if (!reservationMap.has(row.id)) {
          reservationMap.set(row.id, {
            id: row.id,
            reservation_code: row.reservation_code,
            user_id: row.user_id,
            customer_id: row.customer_id,
            customer_name: row.customer_name,
            contact_number: row.contact_number,
            email: row.email,
            pickup_date: row.pickup_date,
            pickup_time: row.pickup_time,
            status: row.status,
            total_amount: row.total_amount,
            payment_status: row.payment_status,
            created_at: row.created_at,
            remarks: row.remarks,
            details: []
          });
        }
        
        if (row.detail_id) {
          reservationMap.get(row.id).details.push({
            detail_id: row.detail_id,
            product_id: row.product_id,
            quantity: row.quantity,
            price: row.price,
            subtotal: row.subtotal,
            discount: row.discount,
            tax: row.tax,
            status: row.detail_status,
            remarks: row.detail_remarks
          });
        }
      });

      const reservation = Array.from(reservationMap.values())[0];

      res.status(201).json({
        success: true,
        message: 'Reservation created successfully',
        id: reservationId,
        reservationCode: reservationCode,
        data: reservation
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
      `SELECT r.*, rd.detail_id, rd.product_id, rd.quantity, rd.price, rd.subtotal, rd.discount, rd.tax, rd.status as detail_status, rd.remarks as detail_remarks
       FROM reservations r 
       LEFT JOIN reservation_details rd ON r.id = rd.reservation_id 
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
          user_id: row.user_id,
          customer_id: row.customer_id,
          customer_name: row.customer_name,
          contact_number: row.contact_number,
          email: row.email,
          pickup_date: row.pickup_date,
          pickup_time: row.pickup_time,
          status: row.status,
          total_amount: row.total_amount,
          payment_status: row.payment_status,
          created_at: row.created_at,
          remarks: row.remarks,
          details: []
        });
      }
      
      if (row.detail_id) {
        reservationsMap.get(row.id).details.push({
          detail_id: row.detail_id,
          product_id: row.product_id,
          quantity: row.quantity,
          price: row.price,
          subtotal: row.subtotal,
          discount: row.discount,
          tax: row.tax,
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
    const reservationsResult = await executeQuery(
      `SELECT r.*, rd.detail_id, rd.product_id, rd.quantity, rd.price, rd.subtotal, rd.discount, rd.tax, rd.status as detail_status, rd.remarks as detail_remarks
       FROM reservations r 
       LEFT JOIN reservation_details rd ON r.id = rd.reservation_id 
       ORDER BY r.created_at DESC`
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
          user_id: row.user_id,
          customer_id: row.customer_id,
          customer_name: row.customer_name,
          contact_number: row.contact_number,
          email: row.email,
          pickup_date: row.pickup_date,
          pickup_time: row.pickup_time,
          status: row.status,
          total_amount: row.total_amount,
          payment_status: row.payment_status,
          created_at: row.created_at,
          remarks: row.remarks,
          details: []
        });
      }
      
      if (row.detail_id) {
        reservationsMap.get(row.id).details.push({
          detail_id: row.detail_id,
          product_id: row.product_id,
          quantity: row.quantity,
          price: row.price,
          subtotal: row.subtotal,
          discount: row.discount,
          tax: row.tax,
          status: row.detail_status,
          remarks: row.detail_remarks
        });
      }
    });

    const reservations = Array.from(reservationsMap.values());

    res.json({
      success: true,
      reservations: reservations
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

// Get reservation by ID with details
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const reservationsResult = await executeQuery(
      `SELECT r.*, rd.detail_id, rd.product_id, rd.quantity, rd.price, rd.subtotal, rd.discount, rd.tax, rd.status as detail_status, rd.remarks as detail_remarks
       FROM reservations r 
       LEFT JOIN reservation_details rd ON r.id = rd.reservation_id 
       WHERE r.id = ?`,
      [id]
    );

    if (!reservationsResult.success) {
      throw new Error(`Failed to fetch reservation: ${reservationsResult.error}`);
    }

    if (reservationsResult.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    // Group details by reservation
    const reservationMap = new Map();
    reservationsResult.data.forEach(row => {
      if (!reservationMap.has(row.id)) {
        reservationMap.set(row.id, {
          id: row.id,
          reservation_code: row.reservation_code,
          user_id: row.user_id,
          customer_id: row.customer_id,
          customer_name: row.customer_name,
          contact_number: row.contact_number,
          email: row.email,
          pickup_date: row.pickup_date,
          pickup_time: row.pickup_time,
          status: row.status,
          total_amount: row.total_amount,
          payment_status: row.payment_status,
          created_at: row.created_at,
          remarks: row.remarks,
          details: []
        });
      }
      
      if (row.detail_id) {
        reservationMap.get(row.id).details.push({
          detail_id: row.detail_id,
          product_id: row.product_id,
          quantity: row.quantity,
          price: row.price,
          subtotal: row.subtotal,
          discount: row.discount,
          tax: row.tax,
          status: row.detail_status,
          remarks: row.detail_remarks
        });
      }
    });

    const reservation = Array.from(reservationMap.values())[0];

    res.json({
      success: true,
      reservation: reservation
    });

  } catch (error) {
    console.error('Get reservation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reservation',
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

// Update reservation details
router.put('/:id/details/:detailId', async (req, res) => {
  try {
    const { id, detailId } = req.params;
    const { quantity, price, status, remarks } = req.body;

    const subtotal = (price || 0) * (quantity || 0);

    const result = await executeQuery(
      'UPDATE reservation_details SET quantity = ?, price = ?, subtotal = ?, status = ?, remarks = ? WHERE reservation_id = ? AND detail_id = ?',
      [quantity, price, subtotal, status, remarks, id, detailId]
    );

    if (!result.success) {
      throw new Error(`Failed to update reservation details: ${result.error}`);
    }

    if (result.data.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Reservation detail not found'
      });
    }

    res.json({
      success: true,
      message: 'Reservation detail updated successfully'
    });

  } catch (error) {
    console.error('Update reservation detail error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update reservation detail',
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

// Delete reservation detail
router.delete('/:id/details/:detailId', async (req, res) => {
  try {
    const { id, detailId } = req.params;

    const result = await executeQuery(
      'DELETE FROM reservation_details WHERE reservation_id = ? AND detail_id = ?',
      [id, detailId]
    );

    if (!result.success) {
      throw new Error(`Failed to delete reservation detail: ${result.error}`);
    }

    if (result.data.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Reservation detail not found'
      });
    }

    res.json({
      success: true,
      message: 'Reservation detail deleted successfully'
    });

  } catch (error) {
    console.error('Delete reservation detail error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete reservation detail',
      error: error.message
    });
  }
});

module.exports = router;