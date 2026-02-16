const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// Get all categories
router.get('/', async (req, res) => {
  try {
    const result = await executeQuery('SELECT * FROM category');
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        count: result.data.length
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch categories',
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

// Get category by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await executeQuery('SELECT * FROM categories WHERE id = ?', [id]);
    
    if (result.success) {
      if (result.data.length > 0) {
        res.json({
          success: true,
          data: result.data[0]
        });
      } else {
        res.status(404).json({
          success: false,
          message: 'Category not found'
        });
      }
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch category',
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

// Create new category
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, description } = req.body;
    
    // Validate required fields
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Name is required'
      });
    }

    const result = await executeQuery(
      'INSERT INTO categories (name, description, created_at, updated_at) VALUES (?, ?, NOW(), NOW())',
      [name, description || null]
    );

    if (result.success) {
      // Get the created category
      const categoryResult = await executeQuery('SELECT * FROM categories WHERE id = ?', [result.data.insertId]);
      
      res.status(201).json({
        success: true,
        message: 'Category created successfully',
        data: categoryResult.data[0]
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to create category',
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

// Update category
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, is_active } = req.body;

    // Check if category exists
    const checkResult = await executeQuery('SELECT * FROM categories WHERE id = ?', [id]);
    if (checkResult.success && checkResult.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    const result = await executeQuery(
      'UPDATE categories SET name = ?, description = ?, is_active = ?, updated_at = NOW() WHERE id = ?',
      [name, description, is_active, id]
    );

    if (result.success) {
      // Get the updated category
      const categoryResult = await executeQuery('SELECT * FROM categories WHERE id = ?', [id]);
      
      res.json({
        success: true,
        message: 'Category updated successfully',
        data: categoryResult.data[0]
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to update category',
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

// Delete category
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if category exists
    const checkResult = await executeQuery('SELECT * FROM categories WHERE id = ?', [id]);
    if (checkResult.success && checkResult.data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    // Check if category has products
    const productCheckResult = await executeQuery('SELECT COUNT(*) as product_count FROM products WHERE category_id = ?', [id]);
    if (productCheckResult.success && productCheckResult.data[0].product_count > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete category with products. Move or delete products first.'
      });
    }

    const result = await executeQuery('DELETE FROM categories WHERE id = ?', [id]);

    if (result.success) {
      res.json({
        success: true,
        message: 'Category deleted successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to delete category',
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