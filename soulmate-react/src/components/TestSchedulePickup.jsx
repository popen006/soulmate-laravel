import React, { useState } from 'react';
import SchedulePickupModal from './SchedulePickupModal';
import './TestSchedulePickup.css';

const TestSchedulePickup = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const testOrderItems = [
    { name: 'Jinro Fresh Soju', quantity: 1, price: 7.99 },
    { name: 'Korean Rice', quantity: 2, price: 5.50 },
    { name: 'Kimchi', quantity: 1, price: 3.99 }
  ];

  const handleReservationSubmit = (reservationData) => {
    console.log('Reservation submitted:', reservationData);
    alert('Reservation successfully submitted!');
  };

  return (
    <div className="test-container">
      <h1>Test Schedule Pickup Modal</h1>
      <p>This is a test page to verify the SchedulePickupModal functionality.</p>
      
      <div className="test-info">
        <h3>Test Order Items:</h3>
        <ul>
          {testOrderItems.map((item, index) => (
            <li key={index}>
              {item.name} - Qty: {item.quantity} - ${item.price.toFixed(2)}
            </li>
          ))}
        </ul>
        <p><strong>Total: ${testOrderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2)}</strong></p>
      </div>

      <button 
        className="test-btn"
        onClick={() => setIsModalOpen(true)}
      >
        Open Schedule Pickup Modal
      </button>

      <SchedulePickupModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        orderItems={testOrderItems}
        onReservationSubmit={handleReservationSubmit}
      />
    </div>
  );
};

export default TestSchedulePickup;