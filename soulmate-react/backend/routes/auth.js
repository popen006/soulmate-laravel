const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();
const { executeQuery } = require('../config/database');
const { generateToken } = require('../middleware/auth');

// Register new user
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, full_name } = req.body;

    // Validate required fields
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username, email, and password are required'
      });
    }

    // Check if user already exists
    const checkUserResult = await executeQuery('SELECT * FROM users WHERE username = ? OR email = ?', [username, email]);
    if (checkUserResult.success && checkUserResult.data.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Username or email already exists'
      });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const result = await executeQuery(
      'INSERT INTO users (username, email, password, full_name, created_at, updated_at) VALUES (?, ?, ?, ?, NOW(), NOW())',
      [username, email, hashedPassword, full_name || null]
    );

    if (result.success) {
      // Get the created user (without password)
      const userResult = await executeQuery('SELECT id, username, email, full_name, created_at FROM users WHERE id = ?', [result.data.insertId]);
      
      // Generate JWT token
      const token = generateToken({
        id: userResult.data[0].id,
        username: userResult.data[0].username,
        email: userResult.data[0].email
      });

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user: userResult.data[0],
          token: token
        }
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to register user',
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

// Login user
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate required fields
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required'
      });
    }

    // Find user
    const result = await executeQuery('SELECT * FROM users WHERE username = ?', [username]);
    
    if (result.success && result.data.length > 0) {
      const user = result.data[0];
      
      // Check password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      
      if (isPasswordValid) {
        // Generate JWT token
        const token = generateToken({
          id: user.id,
          username: user.username,
          email: user.email
        });

        // Return user info (without password) and token
        const userResponse = {
          id: user.id,
          username: user.username,
          email: user.email,
          full_name: user.full_name,
          created_at: user.created_at
        };

        res.json({
          success: true,
          message: 'Login successful',
          data: {
            user: userResponse,
            token: token
          }
        });
      } else {
        res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }
    } else {
      res.status(401).json({
        success: false,
        message: 'Invalid credentials'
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

// Get current user
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    const jwt = require('jsonwebtoken');
    const dotenv = require('dotenv');
    dotenv.config();

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user info
    const result = await executeQuery('SELECT id, username, email, full_name, created_at FROM users WHERE id = ?', [decoded.id]);
    
    if (result.success && result.data.length > 0) {
      res.json({
        success: true,
        data: result.data[0]
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'User not found'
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