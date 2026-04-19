import React, { useState } from 'react';
import { databaseAPI } from '../services/api';

const DatabaseExample = () => {
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const testConnection = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await databaseAPI.testConnection();
      if (result.success) {
        console.log('Database connection successful:', result.data);
      } else {
        console.error('Database connection failed:', result.error);
      }
    } catch (err) {
      console.error('Connection test error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await databaseAPI.getProducts();
      if (result.success) {
        setProducts(result.data);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const addSampleProduct = async () => {
    const sampleProduct = {
      product_name: 'Kimchi',
      remarks: 'Traditional Korean fermented vegetables',
      price: 5.99,
      category_id: 1,
      stock: 50
    };

    setLoading(true);
    setError(null);
    
    try {
      const result = await databaseAPI.addProduct(sampleProduct);
      if (result.success) {
        console.log('Product added successfully:', result.data);
        // Refresh the product list
        fetchProducts();
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  const fetchInventory = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await databaseAPI.getInventory();
      if (result.success) {
        setInventory(result.data);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Failed to fetch inventory');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Database Connection Example</h1>
      

      {/* Actions */}
      <div style={{ marginBottom: '20px' }}>
        <button 
          onClick={fetchProducts}
          disabled={loading}
          style={{ 
            marginRight: '10px', 
            padding: '10px 20px', 
            backgroundColor: '#007bff', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Loading...' : 'Fetch Products'}
        </button>
        
        <button 
          onClick={fetchInventory}
          disabled={loading}
          style={{ 
            marginRight: '10px', 
            padding: '10px 20px', 
            backgroundColor: '#17a2b8', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Loading...' : 'Fetch Inventory'}
        </button>
        
        <button 
          onClick={addSampleProduct}
          disabled={loading}
          style={{ 
            marginRight: '10px', 
            padding: '10px 20px', 
            backgroundColor: '#28a745', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Loading...' : 'Add Sample Product'}
        </button>
        
        <button 
          onClick={testConnection}
          disabled={loading}
          style={{ 
            padding: '10px 20px', 
            backgroundColor: '#ffc107', 
            color: 'black', 
            border: 'none', 
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Loading...' : 'Test Connection'}
        </button>
      </div>

      {/* Error Display */}
      {error && (
        <div style={{ 
          backgroundColor: '#f8d7da', 
          color: '#721c24', 
          padding: '10px', 
          borderRadius: '4px', 
          marginBottom: '20px' 
        }}>
          Error: {error}
        </div>
      )}

      {/* Products List */}
      <div>
        <h3>Products from Database</h3>
        {loading ? (
          <p>Loading products...</p>
        ) : products.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '15px' }}>
            {products.map((product, index) => (
              <div key={index} style={{ 
                border: '1px solid #ddd', 
                padding: '15px', 
                borderRadius: '8px',
                backgroundColor: '#fff'
              }}>
                <h4>#{product.product_id} - {product.product_name || 'Unnamed Product'}</h4>
                <p><strong>Description:</strong> {product.remarks || 'No description available'}</p>
                <p><strong>Price:</strong> ₱{product.price || 'N/A'}</p>
                <p><strong>Category ID:</strong> {product.category_id || 'N/A'}</p>
                <p><strong>Stock:</strong> {product.stock || 'N/A'}</p>
                <p><strong>Status:</strong> {product.status || 'N/A'}</p>
                <p><strong>Added:</strong> {product.date_added || 'N/A'}</p>
              </div>
            ))}
          </div>
        ) : (
          <p>No products found. Click "Fetch Products" to load data from the database.</p>
        )}
      </div>

      {/* Inventory List */}
      <div style={{ marginTop: '30px' }}>
        <h3>Inventory from Database</h3>
        {loading ? (
          <p>Loading inventory...</p>
        ) : inventory?.data?.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '15px' }}>
            {inventory?.data?.map((item, index) => (
              <div key={index} style={{ 
                border: '1px solid #ddd', 
                padding: '15px', 
                borderRadius: '8px',
   
              }}>
                <h4>Inventory Item {item.id || index + 1}</h4>
                <p><strong>Product ID:</strong> {item.product_id || 'N/A'}</p>
                <p><strong>Quantity:</strong> {item.quantity || 'N/A'}</p>
                <p><strong>Location:</strong> {item.location || 'N/A'}</p>
                <p><strong>Last Updated:</strong> {item.updated_at || 'N/A'}</p>
              </div>
            ))}
          </div>
        ) : (
          <p>No inventory found. Click "Fetch Inventory" to load data from the database.</p>
        )}
      </div>

      {/* Instructions */}
      <div style={{ 
        marginTop: '30px', 
        padding: '15px', 
        borderRadius: '8px' 
      }}>
        <h3>How This Works</h3>
        <p>
          This example demonstrates how to connect to your MySQL database using the configuration 
          from your <code>.env</code> file. The React app makes API calls to a backend server 
          which handles the actual database connection.
        </p>
        <p>
          <strong>Note:</strong> React applications cannot connect directly to databases for security reasons. 
          This setup uses a backend API to handle database operations securely.
        </p>
      </div>
    </div>
  );
};

export default DatabaseExample;