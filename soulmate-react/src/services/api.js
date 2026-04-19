

// API base URL - using direct backend URL since proxy might not be working
const API_BASE_URL = 'http://localhost:3000/api';

// Persistent cache for products that should stay loaded
const persistentCache = new Map();

// Simple fetch wrapper for database operations
export const databaseAPI = {
  // Test database connection
  testConnection: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/test-connection`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      console.error('Database connection test failed:', error);
      return { success: false, error: error.message };
    }
  },

  // Get all products from database
  getProducts: async () => {
    // Check if products are already cached
    if (persistentCache.has('products')) {
      console.log('📦 Using cached products data');
      return { 
        success: true, 
        data: persistentCache.get('products'),
        fromCache: true  // Indicate this is cached data
      };
    }
    
    try {
      const response = await fetch(`${API_BASE_URL}/products`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Cache the products data permanently (until page refresh)
      persistentCache.set('products', data);
      console.log('📦 Products cached successfully');
      
      return { success: true, data };
    } catch (error) {
      console.error('Failed to fetch products:', error);
      return { success: false, error: error.message };
    }
  },

  // Add a new product to database
  addProduct: async (productData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      console.error('Failed to add product:', error);
      return { success: false, error: error.message };
    }
  },

  // Update product in database
  updateProduct: async (id, productData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      console.error('Failed to update product:', error);
      return { success: false, error: error.message };
    }
  },

  // Delete product from database
  deleteProduct: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return { success: true, message: 'Product deleted successfully' };
    } catch (error) {
      console.error('Failed to delete product:', error);
      return { success: false, error: error.message };
    }
  },

  // Get all inventory items
  getInventory: async () => {
    // Check if inventory is already cached
    if (persistentCache.has('inventory')) {
      console.log('📦 Using cached inventory data');
      return { success: true, data: persistentCache.get('inventory') };
    }
    
    try {
      const response = await fetch(`${API_BASE_URL}/inventories`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Cache the inventory data permanently (until page refresh)
      persistentCache.set('inventory', data);
      console.log('📦 Inventory cached successfully');
      
      return { success: true, data };
    } catch (error) {
      console.error('Failed to fetch inventory:', error);
      return { success: false, error: error.message };
    }
  },

  // Get inventory item by ID
  getInventoryById: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/inventories/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      console.error('Failed to fetch inventory item:', error);
      return { success: false, error: error.message };
    }
  },

  // Update inventory item
  updateInventory: async (id, inventoryData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/inventories/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(inventoryData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      console.error('Failed to update inventory:', error);
      return { success: false, error: error.message };
    }
  },

  // Get all categories
  getCategories: async () => {
    // Check if categories are already cached
    if (persistentCache.has('categories')) {
      console.log('📦 Using cached categories data');
      return { success: true, data: persistentCache.get('categories') };
    }
    
    try {
      const response = await fetch(`${API_BASE_URL}/categories`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Cache the categories data permanently (until page refresh)
      persistentCache.set('categories', data);
      console.log('📦 Categories cached successfully');
      
      return { success: true, data };
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      return { success: false, error: error.message };
    }
  },

  // Login user
  login: async (credentials) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });
      
      const responseData = await response.json();
      
      if (!response.ok) {
        return { 
          success: false, 
          error: responseData.message || `HTTP error! status: ${response.status}` 
        };
      }
      
      return { success: true, data: responseData.data, token: responseData.token };
    } catch (error) {
      console.error('Failed to login:', error);
      return { success: false, error: 'Network error. Please check your connection and try again.' };
    }
  },

  // Signup user
  signup: async (userData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        return { 
          success: false, 
          error: data.message || `HTTP error! status: ${response.status}` 
        };
      }
      
      return { success: true, data };
    } catch (error) {
      console.error('Failed to signup:', error);
      return { success: false, error: 'Network error. Please check your connection and try again.' };
    }
  },

  // Get all reservations
  getReservations: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/reservations`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      console.error('Failed to fetch reservations:', error);
      return { success: false, error: error.message };
    }
  },

  // Get most bought products
  getMostBoughtProducts: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/transaction-details/most-bought/products`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      console.error('Failed to fetch most bought products:', error);
      return { success: false, error: error.message };
    }
  },

  // Get reservations by customer ID
  getReservationsByCustomer: async (customerId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reservations/customer/${customerId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      console.error('Failed to fetch customer reservations:', error);
      return { success: false, error: error.message };
    }
  },

  // Get reservation by ID
  getReservationById: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reservations/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      console.error('Failed to fetch reservation:', error);
      return { success: false, error: error.message };
    }
  },

  // Create new reservation
  createReservation: async (reservationData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reservations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reservationData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      console.error('Failed to create reservation:', error);
      return { success: false, error: error.message };
    }
  },

  // Update reservation
  updateReservation: async (id, reservationData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reservations/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reservationData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      console.error('Failed to update reservation:', error);
      return { success: false, error: error.message };
    }
  },

  // Delete reservation
  deleteReservation: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reservations/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return { success: true, message: 'Reservation deleted successfully' };
    } catch (error) {
      console.error('Failed to delete reservation:', error);
      return { success: false, error: error.message };
    }
  },

  // Mark reservation as paid
  markReservationAsPaid: async (id, paymentData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reservations/${id}/pay`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      console.error('Failed to mark reservation as paid:', error);
      return { success: false, error: error.message };
    }
  },

  // Create transaction with reservation update
  createTransaction: async (transactionData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/transactions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(transactionData),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      console.error('Failed to create transaction:', error);
      return { success: false, error: error.message };
    }
  }
};

export default databaseAPI;