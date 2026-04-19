import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import databaseAPI from '../services/api';
import { mockDatabaseAPI } from '../services/mockApi';
import './SchedulePickupModal.css';

const SchedulePickupModal = ({ isOpen, onClose, orderItems, onReservationSubmit }) => {
  const { user } = useAuth();
  const [reservationData, setReservationData] = useState({
    pickupDate: '',
    pickupTime: '',
    contactNumber: '',
    specialInstructions: '',
    name: '',
    email: ''
  });

  // Update reservation data when user data loads
  useEffect(() => {
    if (user) {
      setReservationData(prev => ({
        ...prev,
        contactNumber: user.phone || '',
        name: user.full_name || '',
        email: user.email || ''
      }));
    }
  }, [user]);

  // Auto-set pickup date to current date if no date is selected
  useEffect(() => {
    if (!reservationData.pickupDate) {
      const today = new Date();
      setReservationData(prev => ({
        ...prev,
        pickupDate: today.toISOString().split('T')[0]
      }));
    }
  }, []);

  // Set minimum and maximum dates for reservation (current date to exactly 2 weeks)
  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const getMaxDate = () => {
    const today = new Date();
    const twoWeeksLater = new Date(today);
    twoWeeksLater.setDate(today.getDate() + 14);
    return twoWeeksLater.toISOString().split('T')[0];
  };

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
      // Clean the phone number for validation - remove spaces, dashes, and parentheses
      const cleanNumber = reservationData.contactNumber.replace(/[\s\-\(\)]/g, '');
      
      // Check if it matches valid Philippine phone number formats
      // Accepts: 09XXXXXXXXX (11 digits), +639XXXXXXXXX (13 digits), 639XXXXXXXXX (12 digits)
      // Also accepts 7-15 digit numbers for flexibility
      const digitsOnly = cleanNumber.replace(/\D/g, '');
      const isValidFormat = 
        /^09\d{9}$/.test(cleanNumber) ||  // 09XXXXXXXXX (11 digits)
        /^\+639\d{9}$/.test(cleanNumber) ||  // +639XXXXXXXXX (13 digits)
        /^639\d{9}$/.test(cleanNumber) ||  // 639XXXXXXXXX (12 digits)
        (digitsOnly.length >= 10 && digitsOnly.length <= 15 && /^0?9\d{9,10}$/.test(digitsOnly));  // Flexible fallback
      
      if (!isValidFormat) {
        newErrors.contactNumber = 'Please enter a valid Philippine phone number (e.g., 09171234567 or +639171234567)';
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
      // Calculate total
      const total = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      
      // Prepare reservation data with proper structure for backend
      const reservationPayload = {
        pickupDate: reservationData.pickupDate,
        pickupTime: reservationData.pickupTime,
        contactNumber: reservationData.contactNumber,
        specialInstructions: reservationData.specialInstructions,
        customerId: user?.customer_id || user?.id, // Use customer_id from user object
        userName: user?.full_name || user?.name || user?.username,
        userEmail: user?.email,
        orderItems: orderItems.map(item => ({
          productId: item.product_id || item.id, // Use actual product_id from products table
          quantity: item.quantity,
          price: item.price,
          remarks: item.remarks || null
        })),
        totalAmount: total,
        status: 'pending'
      };

      // Submit reservation using the API service
      let response;
      try {
        response = await databaseAPI.createReservation(reservationPayload);
        console.log('Real API successful:', response);
      } catch (apiError) {
        console.log('Real API failed, trying mock API:', apiError);
        // Fallback to mock API if real API fails
        try {
          response = await mockDatabaseAPI.createReservation(reservationPayload);
          console.log('Mock API successful:', response);
        } catch (mockError) {
          console.error('Mock API also failed:', mockError);
          throw new Error('Both real and mock API failed');
        }
      }

      if (response.success) {
        // Debug: Log the response structure
        console.log('Reservation response:', response);
        
        // Set reservation result for confirmation modal
        const reservationCode = response.data?.reservationCode || 
                               response.data?.reservation_code || 
                               response.data?.reservation?.reservation_code || 
                               response.data?.data?.reservation_code || 
                               'RES-' + Math.floor(Math.random() * 100000).toString().padStart(5, '0');
        
        const resultData = {
          pickupDate: reservationData.pickupDate,
          pickupTime: reservationData.pickupTime,
          reservationCode: reservationCode
        };
        
        // Close the SchedulePickupModal first
        onClose();
        
        // Call parent handler with reservation data AND confirmation data
        // The parent (Cart) will handle showing the confirmation modal
        if (onReservationSubmit) {
          onReservationSubmit(reservationPayload, resultData);
        }
        
        // Reset form
        setReservationData({
          pickupDate: '',
          pickupTime: '',
          contactNumber: '',
          specialInstructions: ''
        });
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
  const generateTimeOptions = (selectedDate) => {
    const times = [];
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    
    // If selected date is today and current time is past 6 PM, return empty array
    if (selectedDate === today && currentHour >= 18) {
      return times;
    }
    
    for (let hour = 9; hour <= 18; hour++) {
      // Convert to 12-hour format with AM/PM
      const hour12 = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const time = `${hour12}:00 ${ampm}`;
      
      // Check if this is today and filter out past times
      if (selectedDate === today) {
        // If current time is past this hour, skip it
        if (hour < currentHour || (hour === currentHour && currentMinute > 0)) {
          continue;
        }
      }
      
      times.push(time);
      if (hour < 18) {
        const time30 = `${hour12}:30 ${ampm}`;
        // Check if this is today and filter out past times for :30 slots
        if (selectedDate === today) {
          // If current time is past this :30 slot, skip it
          if (hour < currentHour || (hour === currentHour && currentMinute > 30)) {
            continue;
          }
        }
        times.push(time30);
      }
    }
    return times;
  };

  // Calculate order total
  const calculateTotal = () => {
    return orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  // Get product image for order items
  const getProductImage = (productName) => {
    if (!productName) return '/images/products/nongbu-noodles.jpg';
    
    const lowerName = productName.toLowerCase();
    
    // First try exact matches for specific variants
    const imageMap = {
      // Nongshim variants
      'nongshim shin ramyun': '/images/products/shin-ramyun.jpg',
      'nongshim shin ramyun gourmet spicy': '/images/products/shin-gourmet.jpg',
      'nongshim soon veggie ramyun': '/images/products/soon-veggie.jpg',
      'nongshim tempura udon cup': '/images/products/tempura-udon.jpg',
      
      // Samyang variants
      'samyang buldak original': '/images/products/samyang-original.jpg',
      'samyang buldak carbonara': '/images/products/samyang-carbonara.jpg',
      'samyang buldak rose': '/images/products/samyang-rose.jpg',
      'samyang buldak rosé': '/images/products/samyang-rose.jpg',
      'samyang buldak quattro cheese': '/images/products/samyang-cheese.jpg',
      
      // Ottogi variants
      'ottogi jin ramen spicy': '/images/products/ottogi-spicy.jpg',
      'ottogi jin ramen mild': '/images/products/ottogi-mild.jpg',
      'ottogi cheese ramen': '/images/products/ottogi-cheese.jpg',
      'ottogi spicy cheese ramen': '/images/products/ottogi-spicy-cheese.jpg',
      'ottogi jin jjambbong': '/images/products/ottogi-jjambbong.jpg',
      
      // Lotte Milkis variants
      'lotte milkis original 250ml': '/images/products/milkis-original.jpg',
      'lotte milkis banana 250ml': '/images/products/milkis-banana.jpg',
      'lotte milkis melon 250ml': '/images/products/milkis-melon.jpg',
      'lotte milkis original 1.5l': '/images/products/milkis-large.jpg',
      
      // Jinro Soju variants
      'jinro peach': '/images/products/jinro-peach.jpg',
      'jinro fresh': '/images/products/jinro-fresh.jpg',
      'jinro grape': '/images/products/jinro-grape.jpg',
      'jinro strawberry': '/images/products/jinro-strawberry.jpg',
      'jinro green grape': '/images/products/jinro-green-grape.jpg',
      'jinro plum': '/images/products/jinro-plum.jpg',
      'jinro original': '/images/products/jinro-original.jpg',
      
      // Ice Talk variants
      'ice talk pomegranate': '/images/products/ice-talk-pom.jpg',
      'ice talk green grape': '/images/products/ice-talk-grape.jpg',
      'ice talk peach': '/images/products/ice-talk-peach.jpg',
      
      // Pororo variants
      'pororo strawberry': '/images/products/pororo-strawberry.jpg',
      'pororo apple': '/images/products/pororo-apple.jpg',
      
      // Yopokki variants
      'yopokki sweet spicy': '/images/products/yopokki-sweet-spicy.jpg',
      'yopokki cheese': '/images/products/yopokki-cheese.jpg',
      
      // Kewpie variants
      'kewpie japanese style mayonnaise 1kg': '/images/products/kewpie-mayo-1kg.jpg',
      'kewpie mayonnaise japanese style 130g': '/images/products/kewpie-mayo-130g.jpg',
      'kewpie japanese dressing roasted sesame 210ml': '/images/products/kewpie-sesame-210.jpg',
      'kewpie roasted sesame dressing 1l': '/images/products/kewpie-sesame-1l.jpg',
      'kewpie sushi seasoning 1.9l': '/images/products/kewpie-sushi.jpg',
      
      // Kikkoman variants
      'kikkoman naturally brewed soy sauce 1l': '/images/products/kikkoman-soy.jpg',
      'kikkoman naturally brewed soy sauce 500ml': '/images/products/kikkoman-500.jpg',
      'kikkoman naturally brewed soy sauce 250ml': '/images/products/kikkoman-250.jpg',
      
      // Beksul variants
      'beksul pork galbi sauce': '/images/products/beksul-bbq-galbi.jpg',
      'beksul korean bbq pork galbi sauce': '/images/products/beksul-bbq-galbi.jpg',
      'beksul korean bulgogi sauce beef': '/images/products/beksul-bulgogi-beef.jpg',
      'beksul spicy bulgogi sauce pork': '/images/products/beksul-bulgogi-pork.jpg',
      
      // Yonsei variants
      'yonsei strawberry': '/images/products/yonsei-strawberry.jpg',
      'yonsei melon': '/images/products/yonsei-melon.jpg',
      'yonsei banana': '/images/products/yonsei-banana.jpg',
      
      // General fallbacks for broader categories
      'yopokki': '/images/products/yopokki-sweet-spicy.jpg',
      'jfda': '/images/products/JFDA.jpg',
      'ifuku': '/images/products/ifuku.jpg',
      'nongshim': '/images/products/nongbu-noodles.jpg',
      'suzuka': '/images/products/suzuka-teriyaki.jpg',
      'nissin': '/images/products/nissin-seafood.jpg',
      'otafuku': '/images/products/otafuku-takoyaki.jpg',
      'chilsung': '/images/products/chilsung-lemon.jpg',
      'lotte chilsung': '/images/products/chilsung-lemon.jpg',
      'ice talk': '/images/products/ice-talk-peach.jpg',
      'chingu': '/images/products/chingu-latte.jpg',
      'crying': '/images/products/crying-thaiger.jpg',
      'demisoda': '/images/products/demisoda-lemon.jpg',
      'hanul': '/images/products/hanul-danmuji.jpg',
      'homemade': '/images/products/homemade-kimchi.jpg',
      'ifuki': '/images/products/ifuki-nori.jpg',
      'japanese rice': '/images/products/japanese-rice.jpg',
      'bonito': '/images/products/bonito-flakes.jpg',
      'butane': '/images/products/butane-gas.jpg',
      'mizkan': '/images/products/mizkan-vinegar.jpg',
      'lee kum kee': '/images/products/lee-kum-kee-bbg.jpg',
      'suree': '/images/products/suree-tamarind.jpg',
      'thai': '/images/products/thai-sriracha.jpg',
      'shiitake': '/images/products/shiitake-mushroom.jpg',
      'sundori': '/images/products/sundori-wasabi.jpg',
      'spring roll': '/images/products/spring-roll-fat.jpg',
      'yun shan': '/images/products/yun-shan-danmuji.jpg',
      'bamboo': '/images/products/bamboo-mat.jpg',
      'black sesame': '/images/products/black-sesame.jpg',
      'white sesame': '/images/products/white-sesame.jpg',
      'luncheon meat': '/images/products/luncheon-meat.jpg'
    };

    for (const [key, value] of Object.entries(imageMap)) {
      if (lowerName.includes(key)) {
        return value;
      }
    }
    
    // Default fallback image
    return '/images/products/nongbu-noodles.jpg';
  };

  if (!isOpen) return null;

  return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <button className="continue-shopping-btn" onClick={onClose}>Continue Shopping</button>
            <h2>Schedule Pickup</h2>
            <button className="close-btn" onClick={onClose}>×</button>
          </div>

          <div className="modal-body">
            <div className="form-column">
              <div className="form-section">
                <h3>Contact Information</h3>
                <div className="form-group">
                  <label>Full Name</label>
                  <input 
                    type="text" 
                    value={user?.full_name || ''} 
                    onChange={(e) => setReservationData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter your full name"
                    className={errors.name ? 'error' : ''}
                  />
                  {errors.name && <span className="error-message">{errors.name}</span>}
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input 
                    type="email" 
                    value={user?.email || ''} 
                    onChange={(e) => setReservationData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="Enter your email address"
                    className={errors.email ? 'error' : ''}
                  />
                  {errors.email && <span className="error-message">{errors.email}</span>}
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="contactNumber"
                    value={user?.phone || user?.contact_number || reservationData.contactNumber}
                    onChange={handleInputChange}
                    placeholder="09XXXXXXXXX or +639XXXXXXXXX"
                    className={errors.contactNumber ? 'error' : ''}
                    maxLength="15"
                  />
                  {errors.contactNumber && <span className="error-message">{errors.contactNumber}</span>}
                </div>
              </div>

              <div className="form-section">
                <h3>Pickup Schedule</h3>
                <div className="form-group">
                  <label>Pickup Date</label>
                  <input
                    type="date"
                    name="pickupDate"
                    value={reservationData.pickupDate}
                    onChange={handleInputChange}
                    className={errors.pickupDate ? 'error' : ''}
                    min={getMinDate()}
                    max={getMaxDate()}
                  />
                  {errors.pickupDate && <span className="error-message">{errors.pickupDate}</span>}
                </div>
                <div className="form-group">
                  <label>Pickup Time</label>
                  <select
                    name="pickupTime"
                    value={reservationData.pickupTime}
                    onChange={handleInputChange}
                    className={errors.pickupTime ? 'error' : ''}
                  >
                    <option value="">Select a time</option>
                    {generateTimeOptions(reservationData.pickupDate).map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                  {errors.pickupTime && <span className="error-message">{errors.pickupTime}</span>}
                </div>
              </div>


              <div className="form-actions">
                <button 
                  className="confirm-btn"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Confirming...' : 'Confirm Reservation'}
                </button>
              </div>
            </div>

            <div className="summary-column">
              <div className="summary-header">
                <h3>Order Summary</h3>
              </div>
              
              <div className="order-items">
                {orderItems.map((item, index) => (
                  <div key={index} className="order-item">
                    <div className="item-image-container">
                      <img 
                        src={getProductImage(item.name)} 
                        alt={item.name}
                        className="order-item-image"
                        onError={(e) => {
                          e.target.src = '/images/products/nongbu-noodles.jpg';
                        }}
                      />
                    </div>
                    <div className="item-details">
                      <span className="item-name">{item.name}</span>
                      <span className="item-qty">Qty: {item.quantity}</span>
                    </div>
                    <div className="item-price">₱{(item.price * item.quantity).toFixed(2)}</div>
                  </div>
                ))}
              </div>

              <div className="summary-footer">
                <div className="summary-total">
                  <span>Estimated Total</span>
                  <span className="total-amount">₱{calculateTotal().toFixed(2)}</span>
                </div>
                <div className="payment-info">
                  Pay at pickup • Walk-in only
                </div>
                <div className="note">
                  Note: This is a reservation only. Payment will be collected at pickup. Please arrive within 30 minutes of your scheduled time.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
};

export default SchedulePickupModal;
