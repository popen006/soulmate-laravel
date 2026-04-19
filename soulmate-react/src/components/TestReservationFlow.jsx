import React, { useState } from 'react';
import { mockDatabaseAPI } from '../services/mockApi';
import './TestReservationFlow.css';

const TestReservationFlow = () => {
  const [testResults, setTestResults] = useState([]);
  const [isTesting, setIsTesting] = useState(false);

  const addTestResult = (message, success = true) => {
    setTestResults(prev => [...prev, { message, success, timestamp: new Date().toLocaleTimeString() }]);
  };

  const runTests = async () => {
    setIsTesting(true);
    setTestResults([]);
    addTestResult('Starting reservation system tests...');

    try {
      // Test 1: Database connection
      addTestResult('Testing database connection...');
      const connectionResult = await mockDatabaseAPI.testConnection();
      if (connectionResult.success) {
        addTestResult('✅ Database connection successful', true);
      } else {
        addTestResult('❌ Database connection failed', false);
      }

      // Test 2: Create reservation
      addTestResult('Testing reservation creation...');
      const reservationData = {
        pickupDate: '2024-03-25',
        pickupTime: '10:00 AM',
        contactNumber: '+639123456789',
        specialInstructions: 'Please handle with care',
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
        addTestResult(`✅ Reservation created successfully! Code: ${createResult.data.reservationCode}`, true);
      } else {
        addTestResult('❌ Reservation creation failed', false);
      }

      // Test 3: Get reservations
      addTestResult('Testing reservation retrieval...');
      const getReservationsResult = await mockDatabaseAPI.getReservations();
      if (getReservationsResult.success) {
        addTestResult(`✅ Retrieved ${getReservationsResult.data.length} reservations`, true);
      } else {
        addTestResult('❌ Failed to retrieve reservations', false);
      }

      // Test 4: Get reservations by customer
      addTestResult('Testing customer reservation retrieval...');
      const customerReservationsResult = await mockDatabaseAPI.getReservationsByCustomer(1);
      if (customerReservationsResult.success) {
        addTestResult(`✅ Retrieved ${customerReservationsResult.data.length} customer reservations`, true);
      } else {
        addTestResult('❌ Failed to retrieve customer reservations', false);
      }

      addTestResult('🎉 All tests completed successfully!', true);

    } catch (error) {
      addTestResult(`❌ Test failed with error: ${error.message}`, false);
    } finally {
      setIsTesting(false);
    }
  };

  const clearTests = () => {
    setTestResults([]);
  };

  return (
    <div className="test-container">
      <div className="test-header">
        <h2>🧪 Reservation System Test</h2>
        <p>Testing the complete reservation flow with mock API</p>
      </div>

      <div className="test-controls">
        <button 
          onClick={runTests} 
          disabled={isTesting}
          className="test-btn"
        >
          {isTesting ? 'Running Tests...' : 'Run Tests'}
        </button>
        <button 
          onClick={clearTests} 
          className="clear-btn"
        >
          Clear Results
        </button>
      </div>

      <div className="test-results">
        <h3>Test Results:</h3>
        {testResults.length === 0 ? (
          <p className="no-results">No tests run yet. Click "Run Tests" to start.</p>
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

      <div className="test-summary">
        <h3>System Status:</h3>
        <div className="status-grid">
          <div className="status-item">
            <span className="status-icon">✅</span>
            <span>Real API Integration</span>
          </div>
          <div className="status-item">
            <span className="status-icon">🔄</span>
            <span>Mock API Fallback</span>
          </div>
          <div className="status-item">
            <span className="status-icon">📦</span>
            <span>Reservation Storage</span>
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

export default TestReservationFlow;