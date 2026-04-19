import React, { useState } from 'react';
import { mockDatabaseAPI } from '../services/mockApi';
import './DebugReservation.css';

const DebugReservation = () => {
  const [testResults, setTestResults] = useState([]);
  const [isTesting, setIsTesting] = useState(false);

  const addResult = (message, success = true) => {
    setTestResults(prev => [...prev, { message, success, timestamp: new Date().toLocaleTimeString() }]);
  };

  const testMockAPI = async () => {
    setIsTesting(true);
    setTestResults([]);
    addResult('🧪 Testing Mock API...');

    try {
      // Test 1: Test connection
      addResult('Testing mock API connection...');
      const connectionResult = await mockDatabaseAPI.testConnection();
      if (connectionResult.success) {
        addResult('✅ Mock API connection successful', true);
      } else {
        addResult('❌ Mock API connection failed', false);
      }

      // Test 2: Create reservation
      addResult('Testing mock reservation creation...');
      const reservationData = {
        pickupDate: '2024-03-25',
        pickupTime: '10:00 AM',
        contactNumber: '+639123456789',
        specialInstructions: 'Test reservation',
        userId: 1,
        userName: 'Test User',
        userEmail: 'test@example.com',
        orderItems: [
          {
            productId: 1,
            quantity: 2,
            price: 15.00,
            remarks: 'No remarks'
          }
        ],
        totalAmount: 30.00,
        status: 'pending'
      };

      const createResult = await mockDatabaseAPI.createReservation(reservationData);
      if (createResult.success) {
        addResult(`✅ Mock reservation created! Code: ${createResult.data.reservationCode}`, true);
      } else {
        addResult('❌ Mock reservation creation failed', false);
      }

      // Test 3: Get reservations
      addResult('Testing mock reservation retrieval...');
      const getReservationsResult = await mockDatabaseAPI.getReservations();
      if (getReservationsResult.success) {
        addResult(`✅ Retrieved ${getReservationsResult.data.length} mock reservations`, true);
      } else {
        addResult('❌ Failed to retrieve mock reservations', false);
      }

      addResult('🎉 Mock API test completed!', true);

    } catch (error) {
      addResult(`❌ Mock API test failed: ${error.message}`, false);
    } finally {
      setIsTesting(false);
    }
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <div className="debug-container">
      <div className="debug-header">
        <h2>🔧 Debug Reservation System</h2>
        <p>Testing mock API functionality</p>
      </div>

      <div className="debug-controls">
        <button 
          onClick={testMockAPI} 
          disabled={isTesting}
          className="test-btn"
        >
          {isTesting ? 'Testing...' : 'Test Mock API'}
        </button>
        <button 
          onClick={clearResults} 
          className="clear-btn"
        >
          Clear Results
        </button>
      </div>

      <div className="debug-results">
        <h3>Test Results:</h3>
        {testResults.length === 0 ? (
          <p className="no-results">No tests run yet. Click "Test Mock API" to start.</p>
        ) : (
          <div className="results-list">
            {testResults.map((result, index) => (
              <div key={index} className={`result-item ${result.success ? 'success' : 'error'}`}>
                <span className="timestamp">[{result.timestamp}]</span>
                <span className="message">{result.message}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="debug-info">
        <h3>System Status:</h3>
        <div className="status-grid">
          <div className="status-item">
            <span className="status-icon">✅</span>
            <span>Mock API Ready</span>
          </div>
          <div className="status-item">
            <span className="status-icon">🔄</span>
            <span>Fallback Active</span>
          </div>
          <div className="status-item">
            <span className="status-icon">📱</span>
            <span>Frontend Integration</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DebugReservation;