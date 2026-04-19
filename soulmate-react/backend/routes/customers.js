const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();
const { executeQuery } = require('../config/database');

// Get all customers
router.get('/', async (req, res) => {
  try {
    const result = await executeQuery('SELECT customer_id, full_name, username, email, phone, address, status, date_created, last_login, gender, birthdate FROM customers ORDER BY date_created DESC', []);
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch customers',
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

// Get customer by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await executeQuery('SELECT customer_id, full_name, username, email, phone, address, status, date_created, last_login, gender, birthdate FROM customers WHERE customer_id = ?', [id]);
    
    if (result.success) {
      if (result.data.length > 0) {
        res.json({
          success: true,
          data: result.data[0]
        });
      } else {
        res.status(404).json({
          success: false,
          message: 'Customer not found'
        });
      }
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch customer',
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

// Update customer
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { email, phone } = req.body;

    // Validate required fields
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    // Check if customer exists
    const checkResult = await executeQuery('SELECT * FROM customers WHERE customer_id = ?', [id]);
    if (!checkResult.success || checkResult.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Update customer
    const result = await executeQuery(
      'UPDATE customers SET email = ?, phone = ?, address = ?, gender = ?, birthdate = ?, updated_at = NOW() WHERE customer_id = ?',
      [email, phone || null, req.body.address || null, req.body.gender || null, req.body.birthdate || null, id]
    );

    if (result.success) {
      // Get updated customer
      const updatedResult = await executeQuery('SELECT customer_id, full_name, username, email, phone, address, status, date_created, last_login, gender, birthdate FROM customers WHERE customer_id = ?', [id]);
      
      res.json({
        success: true,
        message: 'Customer updated successfully',
        data: updatedResult.data[0]
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to update customer',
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

// Delete customer
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if customer exists
    const checkResult = await executeQuery('SELECT * FROM customers WHERE customer_id = ?', [id]);
    if (!checkResult.success || checkResult.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Delete customer
    const result = await executeQuery('DELETE FROM customers WHERE customer_id = ?', [id]);

    if (result.success) {
      res.json({
        success: true,
        message: 'Customer deleted successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to delete customer',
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

// Get customer by username
router.get('/username/:username', async (req, res) => {
  try {
    const { username } = req.params;
    
    const result = await executeQuery('SELECT customer_id, full_name, username, email, phone, address, status, date_created, last_login, gender, birthdate FROM customers WHERE username = ?', [username]);
    
    if (result.success) {
      if (result.data.length > 0) {
        res.json({
          success: true,
          data: result.data[0]
        });
      } else {
        res.status(404).json({
          success: false,
          message: 'Customer not found'
        });
      }
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch customer',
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