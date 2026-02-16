const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// Get all products
router.get('/', async (req, res) => {
  try {
    const result = await executeQuery('SELECT * FROM products');
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        count: result.data.length
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch products',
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

// Get product by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await executeQuery('SELECT * FROM products WHERE id = ?', [id]);
    
    if (result.success) {
      if (result.data.length > 0) {
        res.json({
          success: true,
          data: result.data[0]
        });
      } else {
        res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch product',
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

// Create new product
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, description, price, category_id, stock, image_url } = req.body;
    
    // Validate required fields
    if (!name || !price || !category_id) {
      return res.status(400).json({
        success: false,
        message: 'Name, price, and category_id are required'
      });
    }

    const result = await executeQuery(
      'INSERT INTO products (name, description, price, category_id, stock, image_url, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())',
      [name, description, price, category_id, stock || 0, image_url || null]
    );

    if (result.success) {
      // Get the created product
      const productResult = await executeQuery('SELECT * FROM products WHERE id = ?', [result.data.insertId]);
      
      res.status(201).json({
        success: true,
        message: 'Product created successfully',
        data: productResult.data[0]
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to create product',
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

// Update product
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, category_id, stock, image_url, is_active } = req.body;

    // Check if product exists
    const checkResult = await executeQuery('SELECT * FROM products WHERE id = ?', [id]);
    if (checkResult.success && checkResult.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const result = await executeQuery(
      'UPDATE products SET name = ?, description = ?, price = ?, category_id = ?, stock = ?, image_url = ?, is_active = ?, updated_at = NOW() WHERE id = ?',
      [name, description, price, category_id, stock, image_url, is_active, id]
    );

    if (result.success) {
      // Get the updated product
      const productResult = await executeQuery('SELECT * FROM products WHERE id = ?', [id]);
      
      res.json({
        success: true,
        message: 'Product updated successfully',
        data: productResult.data[0]
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to update product',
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

// Delete product
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if product exists
    const checkResult = await executeQuery('SELECT * FROM products WHERE id = ?', [id]);
    if (checkResult.success && checkResult.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const result = await executeQuery('DELETE FROM products WHERE id = ?', [id]);

    if (result.success) {
      res.json({
        success: true,
        message: 'Product deleted successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to delete product',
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

// Search products
router.get('/search/:query', authenticateToken, async (req, res) => {
  try {
    const { query } = req.params;
    const searchQuery = `%${query}%`;
    
    const result = await executeQuery(
      'SELECT * FROM products WHERE name LIKE ? OR description LIKE ? ORDER BY created_at DESC',
      [searchQuery, searchQuery]
    );

    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        count: result.data.length
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to search products',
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