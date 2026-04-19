import React from 'react';
import { useNavigate } from 'react-router-dom';
import './ReservationConfirmationModal.css';

const ReservationConfirmationModal = ({ isOpen, onClose, reservationData }) => {
  const navigate = useNavigate();

  // Debug: Log when modal opens and what data it receives
  React.useEffect(() => {
    if (isOpen && reservationData) {
      console.log('ReservationConfirmationModal opened with data:', reservationData);
    }
  }, [isOpen, reservationData]);

  if (!isOpen || !reservationData) return null;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const formatTime = (timeString) => {
    // Convert time string to proper format
    return timeString;
  };

  const handleViewReservations = () => {
    onClose();
    navigate('/my-reservations');
  };

  const handleContinueShopping = () => {
    onClose();
    navigate('/products');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="confirmation-header">
          <div className="success-icon">✓</div>
          <h2>Reservation Confirmed!</h2>
          <p>Your items have been reserved. We'll have them ready for pickup at your scheduled time.</p>
        </div>

        <div className="confirmation-details">
          <h3>Pickup Details</h3>
          <div className="detail-item">
            <span className="detail-label">Date:</span>
            <span className="detail-value">{formatDate(reservationData.pickupDate)}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Time:</span>
            <span className="detail-value">{formatTime(reservationData.pickupTime)}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Store:</span>
            <span className="detail-value">Soulmate Korean Food Mart<br />Daet, Camarines Norte</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Reservation Code:</span>
            <span className="detail-value reservation-code">{reservationData.reservationCode || 'RES-00001'}</span>
          </div>
        </div>

        <div className="confirmation-actions">
          <button 
            className="view-reservations-btn"
            onClick={handleViewReservations}
          >
            View My Reservations
          </button>
          <button 
            className="continue-shopping-btn"
            onClick={handleContinueShopping}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReservationConfirmationModal;