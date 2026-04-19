const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();
const { executeQuery } = require('../config/database');
const { generateToken } = require('../middleware/auth');

// Register new customer (signup)
router.post('/signup', async (req, res) => {
  try {
    const { full_name, username, email, password, phone, address, gender, birthdate } = req.body;

    // Validate required fields
    if (!full_name || !username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Full name, username, email, and password are required'
      });
    }

    // Validate name format (letters and spaces only)
    if (!/^[a-zA-Z\s]+$/.test(full_name)) {
      return res.status(400).json({
        success: false,
        message: 'Name should contain only letters and spaces'
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address'
      });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Validate address
    if (!address || address.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Address is required'
      });
    }

    // Validate gender
    if (!gender || (gender !== 'Male' && gender !== 'Female')) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid gender'
      });
    }

    // Validate birthdate
    if (!birthdate) {
      return res.status(400).json({
        success: false,
        message: 'Birth date is required'
      });
    }

    // Check if birthdate is in the future
    const birthDateObj = new Date(birthdate);
    const today = new Date();
    if (birthDateObj > today) {
      return res.status(400).json({
        success: false,
        message: 'Birth date cannot be in the future'
      });
    }

    // Check if customer already exists
    const checkCustomerResult = await executeQuery('SELECT * FROM customers WHERE username = ? OR email = ?', [username, email]);
    if (checkCustomerResult.success && checkCustomerResult.data.length > 0) {
      const existingCustomer = checkCustomerResult.data[0];
      if (existingCustomer.username === username) {
        return res.status(400).json({
          success: false,
          message: 'Username already exists'
        });
      } else {
        return res.status(400).json({
          success: false,
          message: 'Email already exists'
        });
      }
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create customer
    const result = await executeQuery(
      'INSERT INTO customers (full_name, username, email, password, phone, address, gender, birthdate, role, status, date_created, last_login) VALUES (?, ?, ?, ?, ?, ?, ?, ?, "customer", "active", NOW(), NULL)',
      [full_name, username, email, hashedPassword, phone || null, address || null, gender || null, birthdate || null]
    );

    if (result.success) {
      res.status(201).json({
        success: true,
        message: 'Account created successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to create account',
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

// Login customer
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

    // Find customer
    const result = await executeQuery('SELECT * FROM customers WHERE username = ?', [username]);
    
    if (result.success && result.data.length > 0) {
      const customer = result.data[0];
      
      // Check password - handle both plain text and hashed passwords
      let isPasswordValid = false;
      
      // Check if the stored password looks like a bcrypt hash (starts with $2a$, $2b$, or $2y$)
      const isHashedPassword = customer.password && 
        (customer.password.startsWith('$2a$') || 
         customer.password.startsWith('$2b$') || 
         customer.password.startsWith('$2y$'));
      
      if (isHashedPassword) {
        // Try bcrypt comparison for properly hashed passwords
        try {
          isPasswordValid = await bcrypt.compare(password, customer.password);
        } catch (bcryptError) {
          isPasswordValid = false;
        }
      } else {
        // Direct comparison for plain text passwords (legacy data)
        isPasswordValid = password === customer.password;
        
        // If plain text comparison works, hash the password for future logins
        if (isPasswordValid) {
          const saltRounds = 10;
          const hashedPassword = await bcrypt.hash(password, saltRounds);
          await executeQuery('UPDATE customers SET password = ? WHERE customer_id = ?', [hashedPassword, customer.customer_id]);
        }
      }
      
      if (isPasswordValid) {
        // Update last_login
        await executeQuery('UPDATE customers SET last_login = NOW() WHERE customer_id = ?', [customer.customer_id]);
        
        // Generate JWT token
        const jwt = require('jsonwebtoken');
        const dotenv = require('dotenv');
        const path = require('path');
        
        // Load .env from the backend directory
        dotenv.config({ path: path.join(__dirname, '../.env') });
        
        const token = jwt.sign({
          id: customer.customer_id,
          username: customer.username,
          email: customer.email
        }, process.env.JWT_SECRET, {
          expiresIn: process.env.JWT_EXPIRES_IN || '7d'
        });

        // Return customer info (without password) and token
        const customerResponse = {
          id: customer.customer_id,
          full_name: customer.full_name,
          username: customer.username,
          email: customer.email,
          phone: customer.phone,
          address: customer.address,
          status: customer.status,
          date_created: customer.date_created,
          last_login: customer.last_login,
          gender: customer.gender,
          birthdate: customer.birthdate
        };

        res.json({
          success: true,
          message: 'Login successful',
          data: customerResponse,
          token: token
        });
      } else {
        res.status(401).json({
          success: false,
          message: 'Invalid password'
        });
      }
    } else {
      res.status(401).json({
        success: false,
        message: 'Username not found'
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
    
    // Get customer info from customers table
    const result = await executeQuery('SELECT customer_id as id, username, email, full_name, date_created as created_at FROM customers WHERE customer_id = ?', [decoded.id]);
    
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