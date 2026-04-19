const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');

// Import routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const inventoryRoutes = require('./routes/inventories');
const customerRoutes = require('./routes/customers');
const reservationRoutes = require('./routes/reservations');
const transactionRoutes = require('./routes/transactions');
const transactionDetailRoutes = require('./routes/transaction_details');
// Import database connection
const { testConnection, closeConnection } = require('./config/database');
// Import auto-cancellation service
const { scheduleAutoCancellation } = require('./services/autoCancelReservations');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Test database connection on startup
testConnection().then((connected) => {
  if (!connected) {
    console.log('❌ Starting server without database connection');
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/inventories', inventoryRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/transaction-details', transactionDetailRoutes);
// Test connection endpoint
app.get('/api/test-connection', async (req, res) => {
  const { testConnection } = require('./config/database');
  const connected = await testConnection();
  
  if (connected) {
    res.json({
      success: true,
      message: 'Database connection successful',
      timestamp: new Date().toISOString()
    });
  } else {
    res.status(500).json({
      success: false,
      message: 'Database connection failed',
      timestamp: new Date().toISOString()
    });
  }
});

// Root endpoint
app.get('/api', (req, res) => {
  res.json({
    message: 'Soulmate Korean Food Mart API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      products: '/api/products',
      categories: '/api/categories',
      inventories: '/api/inventories',
      customers: '/api/customers',
      transactions: '/api/transactions',
      transactionDetails: '/api/transaction-details'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 API available at: http://localhost:${PORT}/api`);
  
  // Schedule auto-cancellation of expired reservations
  scheduleAutoCancellation();
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('👋 SIGTERM received, shutting down gracefully');
  server.close(async () => {
    await closeConnection();
    process.exit(0);
  });
});

process.on('SIGINT', async () => {
  console.log('👋 SIGINT received, shutting down gracefully');
  server.close(async () => {
    await closeConnection();
    process.exit(0);
  });
});

module.exports = app;