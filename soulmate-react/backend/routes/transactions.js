const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// Get all transactions
router.get('/', async (req, res) => {
  try {
    const result = await executeQuery(`
      SELECT t.*
      FROM transactions t
      ORDER BY t.transaction_date DESC
    `);
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        count: result.data.length
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch transactions',
        error: result.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Get transaction by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await executeQuery(`
      SELECT t.*
      FROM transactions t
      WHERE t.id = ?
    `, [id]);
    
    if (result.success) {
      if (result.data.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Transaction not found'
        });
      }
      
      res.json({
        success: true,
        data: result.data[0]
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch transaction',
        error: result.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Add a new transaction
router.post('/', async (req, res) => {
  try {
    const { customer_id, payment_method, total_amount, remarks, reservation_id } = req.body;
    
    // Basic validation
    if (!payment_method || !total_amount) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: payment_method, total_amount'
      });
    }

    // Start transaction to ensure data consistency
    const connection = await require('../config/database').pool.getConnection();
    
    try {
      await connection.beginTransaction();

      // Insert transaction
      const [transactionResult] = await connection.execute(
        'INSERT INTO transactions (customer_id, payment_method, total_amount, remarks, transaction_date) VALUES (?, ?, ?, ?, NOW())',
        [customer_id || null, payment_method, total_amount, remarks || null]
      );

      let reservationUpdated = false;
      
      // If reservation_id is provided, update the reservation status
      if (reservation_id) {
        // Update reservation payment status and overall status
        const [reservationResult] = await connection.execute(
          'UPDATE reservations SET payment_status = "paid", status = "completed", updated_at = NOW() WHERE id = ? AND customer_id = ?',
          [reservation_id, customer_id || null]
        );
        
        if (reservationResult.affectedRows > 0) {
          reservationUpdated = true;
        }
      }

      await connection.commit();

      res.json({
        success: true,
        message: 'Transaction added successfully',
        data: { 
          transaction_id: transactionResult.insertId, 
          customer_id, 
          payment_method, 
          total_amount, 
          remarks,
          reservation_updated: reservationUpdated,
          transaction_date: new Date().toISOString()
        }
      });

    } catch (transactionError) {
      await connection.rollback();
      throw transactionError;
    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('Transaction creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add transaction',
      error: error.message
    });
  }
});

// Update a transaction
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { customer_id, payment_method, total_amount, remarks } = req.body;
    
    const result = await executeQuery(
      'UPDATE transactions SET customer_id = ?, payment_method = ?, total_amount = ?, remarks = ? WHERE id = ?',
      [customer_id || null, payment_method, total_amount, remarks || null, id]
    );

    if (result.success) {
      res.json({
        success: true,
        message: 'Transaction updated successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to update transaction',
        error: result.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Delete a transaction
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // First delete related transaction details
    await executeQuery('DELETE FROM transaction_details WHERE transaction_id = ?', [id]);
    
    // Then delete the transaction
    const result = await executeQuery(
      'DELETE FROM transactions WHERE id = ?',
      [id]
    );

    if (result.success) {
      res.json({
        success: true,
        message: 'Transaction deleted successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to delete transaction',
        error: result.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;