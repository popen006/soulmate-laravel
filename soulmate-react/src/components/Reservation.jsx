import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './Reservation.css';
import databaseAPI from '../services/api';

const Reservation = ({ onReservationSubmit }) => {
  const { user } = useAuth();
  const [reservationData, setReservationData] = useState({
    pickupDate: '',
    pickupTime: '',
    contactNumber: '',
    specialInstructions: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setReservationData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!reservationData.pickupDate) {
      newErrors.pickupDate = 'Please select a pickup date';
    }
    
    if (!reservationData.pickupTime) {
      newErrors.pickupTime = 'Please select a pickup time';
    }
    
    if (!reservationData.contactNumber) {
      newErrors.contactNumber = 'Please enter a contact number';
    } else {
      // Clean the phone number for validation
      const cleanNumber = reservationData.contactNumber.replace(/\s|-/g, '');
      
      // Check if it matches valid Philippine phone number formats
      const isValidFormat = /^(\+63\d{10}|09\d{9})$/.test(cleanNumber);
      
      if (!isValidFormat) {
        newErrors.contactNumber = 'Please enter a valid Philippine phone number (+639XXXXXXXXX or 09XXXXXXXXX)';
      }
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Prepare reservation data with proper structure for backend
      const reservationPayload = {
        pickupDate: reservationData.pickupDate,
        pickupTime: reservationData.pickupTime,
        contactNumber: reservationData.contactNumber,
        specialInstructions: reservationData.specialInstructions,
        customerId: user?.customer_id || user?.id,
        userName: user?.full_name,
        userEmail: user?.email,
        status: 'pending'
      };

      // Submit reservation using the API service
      const response = await databaseAPI.createReservation(reservationPayload);

      if (response.success) {
        onReservationSubmit(reservationPayload);
        
        // Reset form
        setReservationData({
          pickupDate: '',
          pickupTime: '',
          contactNumber: '',
          specialInstructions: ''
        });
        
        alert('Reservation successfully submitted!');
      } else {
        throw new Error(response.error || 'Failed to submit reservation');
      }
    } catch (error) {
      console.error('Reservation submission error:', error);
      alert('Failed to submit reservation. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Generate time options for pickup
  const generateTimeOptions = () => {
    const times = [];
    for (let hour = 9; hour <= 18; hour++) {
      // Convert to 12-hour format with AM/PM
      const hour12 = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const time = `${hour12}:00 ${ampm}`;
      times.push(time);
      if (hour < 18) {
        const time30 = `${hour12}:30 ${ampm}`;
        times.push(time30);
      }
    }
    return times;
  };

  return (
    <div className="reservation-container">
      <div className="reservation-card">
        <div className="reservation-header">
          <h2>Reservation Details</h2>
          <p>Schedule your pickup for your selected items</p>
        </div>

        <form onSubmit={handleSubmit} className="reservation-form">
          <div className="reservation-section">
            <h3>Account Information</h3>
            <div className="account-info">
              <div className="info-item">
                <label>Name:</label>
                <span>{user?.full_name || user?.name || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Email:</label>
                <span>{user?.email || 'N/A'}</span>
              </div>
            </div>
          </div>

          <div className="reservation-section">
            <h3>Pickup Details</h3>
            
            <div className="form-group">
              <label htmlFor="pickupDate">Pickup Date *</label>
              <input
                type="date"
                id="pickupDate"
                name="pickupDate"
                value={reservationData.pickupDate}
                onChange={handleInputChange}
                className={errors.pickupDate ? 'error' : ''}
                min={new Date().toISOString().split('T')[0]}
              />
              {errors.pickupDate && <span className="error-message">{errors.pickupDate}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="pickupTime">Pickup Time *</label>
              <select
                id="pickupTime"
                name="pickupTime"
                value={reservationData.pickupTime}
                onChange={handleInputChange}
                className={errors.pickupTime ? 'error' : ''}
              >
                <option value="">Select a time</option>
                {generateTimeOptions().map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
              {errors.pickupTime && <span className="error-message">{errors.pickupTime}</span>}
            </div>
          </div>

          <div className="reservation-section">
            <h3>Contact Information</h3>
            
            <div className="form-group">
              <label htmlFor="contactNumber">Contact Number *</label>
              <input
                type="tel"
                id="contactNumber"
                name="contactNumber"
                value={reservationData.contactNumber}
                onChange={handleInputChange}
                placeholder="+63"
                className={errors.contactNumber ? 'error' : ''}
                maxLength="13"
              />
              {errors.contactNumber && <span className="error-message">{errors.contactNumber}</span>}
              <small className="form-hint">Please provide a valid Philippine mobile number (+639XXXXXXXXX or 09XXXXXXXXX)</small>
            </div>

            <div className="form-group">
              <label htmlFor="specialInstructions">Special Instructions</label>
              <textarea
                id="specialInstructions"
                name="specialInstructions"
                value={reservationData.specialInstructions}
                onChange={handleInputChange}
                placeholder="Any special instructions for your pickup..."
                rows="4"
              />
              <small className="form-hint">Optional: Include any special instructions or notes</small>
            </div>
          </div>

          <div className="reservation-actions">
            <button 
              type="submit" 
              className="submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Reservation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Reservation;
