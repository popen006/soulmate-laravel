// Mock API for testing reservation functionality when backend is not available
const mockReservations = [];

export const mockDatabaseAPI = {
  // Test database connection
  testConnection: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          message: 'Mock database connection successful',
          timestamp: new Date().toISOString()
        });
      }, 100);
    });
  },

  // Get all products from database (mock data)
  getProducts: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockProducts = [
          {
            id: 1,
            name: 'Nongshim Shin Ramyun',
            price: 15.00,
            category_id: 1,
            image_url: '/images/products/shin-ramyun.jpg'
          },
          {
            id: 2,
            name: 'Samyang Buldak Original',
            price: 20.00,
            category_id: 1,
            image_url: '/images/products/samyang-original.jpg'
          },
          {
            id: 3,
            name: 'Jinro Soju Original',
            price: 120.00,
            category_id: 2,
            image_url: '/images/products/jinro-original.jpg'
          }
        ];
        resolve({ success: true, data: mockProducts });
      }, 100);
    });
  },

  // Get all inventory items (mock data)
  getInventory: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockInventory = [
          {
            id: 1,
            product_id: 1,
            quantity: 50,
            reorder_level: 10
          },
          {
            id: 2,
            product_id: 2,
            quantity: 30,
            reorder_level: 5
          },
          {
            id: 3,
            product_id: 3,
            quantity: 20,
            reorder_level: 5
          }
        ];
        resolve({ success: true, data: mockInventory });
      }, 100);
    });
  },

  // Get all categories (mock data)
  getCategories: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockCategories = [
          {
            id: 1,
            name: 'Instant Noodles',
            description: 'Instant ramen and noodles'
          },
          {
            id: 2,
            name: 'Beverages',
            description: 'Korean drinks and beverages'
          },
          {
            id: 3,
            name: 'Snacks',
            description: 'Korean snacks and treats'
          }
        ];
        resolve({ success: true, data: mockCategories });
      }, 100);
    });
  },

  // Login user (mock)
  login: async (credentials) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (credentials.email === 'test@example.com' && credentials.password === 'password') {
          resolve({
            success: true,
            data: {
              id: 1,
              full_name: 'Test User',
              email: 'test@example.com',
              phone: '+639123456789'
            },
            token: 'mock-jwt-token'
          });
        } else {
          resolve({
            success: false,
            error: 'Invalid credentials'
          });
        }
      }, 500);
    });
  },

  // Signup user (mock)
  signup: async (userData) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            id: Math.floor(Math.random() * 1000),
            full_name: userData.full_name,
            email: userData.email,
            phone: userData.phone
          }
        });
      }, 500);
    });
  },

  // Get all reservations (mock)
  getReservations: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true, data: mockReservations });
      }, 100);
    });
  },

  // Get reservations by customer ID (mock)
  getReservationsByCustomer: async (customerId) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const customerReservations = mockReservations.filter(r => r.user_id === customerId);
        resolve({ success: true, data: customerReservations });
      }, 100);
    });
  },

  // Get reservation by ID (mock)
  getReservationById: async (id) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const reservation = mockReservations.find(r => r.id === id);
        if (reservation) {
          resolve({ success: true, data: reservation });
        } else {
          resolve({ success: false, error: 'Reservation not found' });
        }
      }, 100);
    });
  },

  // Create new reservation (mock)
  createReservation: async (reservationData) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Build product_ids and quantities as comma-separated strings (matching backend format)
        const orderItems = reservationData.orderItems || [];
        const productIds = orderItems.map(item => item.productId || item.product_id || item.id).join(',');
        const quantities = orderItems.map(item => parseInt(item.quantity) || 0).join(',');

        const newReservation = {
          id: Math.floor(Math.random() * 100000),
          reservation_code: `RES-${String(Date.now()).slice(-5)}`,
          customer_name: reservationData.userName || reservationData.userEmail || 'Unknown',
          contact_number: reservationData.contactNumber,
          email: reservationData.userEmail,
          pickup_date: reservationData.pickupDate,
          pickup_time: reservationData.pickupTime,
          status: 'pending',
          total_amount: reservationData.totalAmount,
          payment_status: 'pending',
          created_at: new Date().toISOString(),
          remarks: reservationData.specialInstructions || null,
          user_id: reservationData.userId,
          product_id: productIds,
          quantity: quantities,
          order_items: orderItems
        };

        mockReservations.push(newReservation);
        resolve({
          success: true,
          data: {
            id: newReservation.id,
            reservationCode: newReservation.reservation_code,
            reservation: newReservation
          }
        });
      }, 1000); // Simulate network delay
    });
  },

  // Update reservation (mock)
  updateReservation: async (id, reservationData) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const index = mockReservations.findIndex(r => r.id === id);
        if (index !== -1) {
          mockReservations[index] = { ...mockReservations[index], ...reservationData };
          resolve({ success: true, data: mockReservations[index] });
        } else {
          resolve({ success: false, error: 'Reservation not found' });
        }
      }, 100);
    });
  },

  // Delete reservation (mock)
  deleteReservation: async (id) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const index = mockReservations.findIndex(r => r.id === id);
        if (index !== -1) {
          mockReservations.splice(index, 1);
          resolve({ success: true, message: 'Reservation deleted successfully' });
        } else {
          resolve({ success: false, error: 'Reservation not found' });
        }
      }, 100);
    });
  }
};

export default mockDatabaseAPI;