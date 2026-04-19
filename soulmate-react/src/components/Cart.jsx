import React, { useState } from 'react';
import './Cart.css';
import SchedulePickupModal from './SchedulePickupModal';
import ReservationConfirmationModal from './ReservationConfirmationModal';

const Cart = ({ cart, onUpdateQuantity, onRemoveItem, onShowCart, isCartOpen, onSchedulePickup }) => {
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [confirmationData, setConfirmationData] = useState(null);

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleSchedulePickup = () => {
    setIsScheduleModalOpen(true);
  };

  const handleReservationSubmit = (reservationData, confirmationData) => {
    // Convert cart items to the format expected by the modal
    const orderItems = cart.map(item => ({
      name: item.name,
      quantity: item.quantity,
      price: item.price
    }));
    
    // Call the parent's onSchedulePickup function with the reservation data
    onSchedulePickup(orderItems, reservationData);
    
    // Close the schedule modal
    setIsScheduleModalOpen(false);
    
    // Show confirmation modal with the reservation result
    if (confirmationData) {
      setConfirmationData(confirmationData);
      setShowConfirmation(true);
    }
  };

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

  return (
    <>
    <div className={`cart-panel ${isCartOpen ? 'open' : ''}`}>
      <div className="cart-header">
        <h3>Shopping Cart</h3>
        <button className="close-btn" onClick={onShowCart}>
          ✕
        </button>
      </div>
      
      <div className="cart-content">
        {cart.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-icon">🛒</div>
            <h4>Your cart is empty</h4>
            <p>Add some products to get started!</p>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cart.map((item) => (
                <div key={item.id} className="cart-item">
                  <img 
                    src={getProductImage(item.name)} 
                    alt={item.name}
                    className="item-image"
                    onError={(e) => {
                      e.target.src = '/images/products/nongbu-noodles.jpg';
                    }}
                  />
                  <div className="item-details">
                    <h4 className="item-name">{item.name}</h4>
                    <div className="quantity-controls">
                      <div className="quantity-group">
                        <button 
                          className="qty-btn minus-btn"
                          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                        >
                          −
                        </button>
                        <span className="quantity">{item.quantity}</span>
                        <button 
                          className="qty-btn"
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      <button 
                        className="remove-btn"
                        onClick={() => onRemoveItem(item.id)}
                      >
                        <img 
                          src="https://cdn-icons-png.flaticon.com/128/6861/6861362.png" 
                          alt="Remove"
                          style={{ width: '20px', height: '20px' }}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
          </>
        )}
      </div>

      {cart.length > 0 && (
        <div className="cart-footer">
          <div className="cart-summary">
            <div className="summary-row total-row">
              <span>Total:</span>
              <span>₱{total.toFixed(2)}</span>
            </div>
          </div>
          <button 
            className="schedule-btn"
            onClick={handleSchedulePickup}
          >
            Schedule Pickup
          </button>
        </div>
      )}

      {/* Schedule Pickup Modal */}
      <SchedulePickupModal 
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        orderItems={cart.map(item => ({
          id: item.id,
          product_id: item.product_id || item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price
        }))}
        onReservationSubmit={handleReservationSubmit}
      />

    </div>

    {/* Reservation Confirmation Modal - Rendered outside cart-panel so it stays visible after cart closes */}
    <ReservationConfirmationModal
      isOpen={showConfirmation}
      onClose={() => setShowConfirmation(false)}
      reservationData={confirmationData}
    />
    </>
  );
};

export default Cart;
