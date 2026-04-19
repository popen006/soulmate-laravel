const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// Get all transaction details
router.get('/', async (req, res) => {
  try {
    const result = await executeQuery(`
      SELECT td.*, t.transaction_date, p.product_name, p.price as product_price
      FROM transaction_details td
      JOIN transactions t ON td.transaction_id = t.transaction_id
      JOIN products p ON td.product_id = p.product_id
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
        message: 'Failed to fetch transaction details',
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

// Get transaction details by transaction ID
router.get('/transaction/:transactionId', async (req, res) => {
  try {
    const { transactionId } = req.params;
    
    const result = await executeQuery(`
      SELECT td.*, t.transaction_date, p.product_name, p.price as product_price
      FROM transaction_details td
      JOIN transactions t ON td.transaction_id = t.transaction_id
      JOIN products p ON td.product_id = p.product_id
      WHERE td.transaction_id = ?
    `, [transactionId]);
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        count: result.data.length
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch transaction details',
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

// Get transaction detail by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await executeQuery(`
      SELECT td.*, t.transaction_date, p.product_name, p.price as product_price
      FROM transaction_details td
      JOIN transactions t ON td.transaction_id = t.transaction_id
      JOIN products p ON td.product_id = p.product_id
      WHERE td.id = ?
    `, [id]);
    
    if (result.success) {
      if (result.data.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Transaction detail not found'
        });
      }
      
      res.json({
        success: true,
        data: result.data[0]
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch transaction detail',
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

// Add a new transaction detail
router.post('/', async (req, res) => {
  try {
    const { transaction_id, product_id, quantity, unit_price, total_price } = req.body;
    
    // Basic validation
    if (!transaction_id || !product_id || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: transaction_id, product_id, quantity'
      });
    }

    // If unit_price and total_price are not provided, calculate them
    let final_unit_price = unit_price;
    let final_total_price = total_price;
    
    if (!final_unit_price || !final_total_price) {
      // Get product price from database
      const productResult = await executeQuery(
        'SELECT price FROM products WHERE product_id = ?',
        [product_id]
      );
      
      if (productResult.success && productResult.data.length > 0) {
        final_unit_price = final_unit_price || productResult.data[0].price;
        final_total_price = final_total_price || (final_unit_price * quantity);
      } else {
        return res.status(400).json({
          success: false,
          message: 'Product not found or price not available'
        });
      }
    }

    const result = await executeQuery(
      'INSERT INTO transaction_details (transaction_id, product_id, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)',
      [transaction_id, product_id, quantity, final_unit_price, final_total_price]
    );

    if (result.success) {
      res.json({
        success: true,
        message: 'Transaction detail added successfully',
        data: { 
          transaction_detail_id: result.insertId,
          transaction_id,
          product_id,
          quantity,
          unit_price: final_unit_price,
          total_price: final_total_price
        }
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to add transaction detail',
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

// Update a transaction detail
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { transaction_id, product_id, quantity, unit_price, total_price } = req.body;
    
    const result = await executeQuery(
      'UPDATE transaction_details SET transaction_id = ?, product_id = ?, quantity = ?, unit_price = ?, total_price = ? WHERE id = ?',
      [transaction_id, product_id, quantity, unit_price, total_price, id]
    );

    if (result.success) {
      res.json({
        success: true,
        message: 'Transaction detail updated successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to update transaction detail',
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

// Delete a transaction detail
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await executeQuery(
      'DELETE FROM transaction_details WHERE id = ?',
      [id]
    );

    if (result.success) {
      res.json({
        success: true,
        message: 'Transaction detail deleted successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to delete transaction detail',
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

// Get featured products (most bought from database)
router.get('/most-bought/products', async (req, res) => {
  try {
    console.log('🔍 Fetching most bought products...');
    
    // Get the most bought products based on actual transaction data
    // Only show products that have been sold (exist in transaction_details)
    const result = await executeQuery(`
      SELECT 
        p.product_id,
        p.product_name,
        p.price,
        p.category_id,
        p.status,
        COALESCE(i.current_stock, 0) as stock,
        COALESCE(SUM(td.quantity), 0) as total_quantity_sold,
        COALESCE(COUNT(td.transaction_id), 0) as transaction_count,
        COALESCE(SUM(td.subtotal), 0) as total_revenue
      FROM products p
      LEFT JOIN inventory i ON p.product_id = i.product_id
      LEFT JOIN transaction_details td ON p.product_id = td.product_id
      LEFT JOIN transactions t ON td.transaction_id = t.transaction_id AND t.status = 'completed'
      WHERE p.status = 'active'
      GROUP BY p.product_id, p.product_name, p.price, p.category_id, p.status, i.current_stock
      HAVING total_quantity_sold > 0
      ORDER BY total_quantity_sold DESC, total_revenue DESC, transaction_count DESC
      LIMIT 8
    `);
    
    console.log('🔍 Query result:', {
      success: result.success,
      error: result.error,
      dataCount: result.data ? result.data.length : 0
    });
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        count: result.data.length,
        message: result.data.length > 0 
          ? `Showing ${result.data.length} most bought products` 
          : 'No products with sales data found'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch most bought products',
        error: result.error
      });
    }
  } catch (error) {
    console.error('❌ Error in most-bought/products endpoint:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;
