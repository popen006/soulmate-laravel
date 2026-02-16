

// API base URL - using /api prefix for proxy configuration
const API_BASE_URL = '/api'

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
  }
};

export default databaseAPI;