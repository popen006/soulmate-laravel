import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Home from './components/Home';
import Products from './components/Products';
import Contact from './components/Contact';
import DatabaseExample from './components/DatabaseExample';
import NotFound from './components/NotFound';
import ReservationPage from './components/ReservationPage';
import MyReservations from './components/MyReservations';
import Cart from './components/Cart';
import DebugReservation from './components/DebugReservation';
import './App.css';

function App() {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    // Load cart from localStorage on component mount
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (error) {
        console.error('Error loading cart from localStorage:', error);
      }
    }
  }, []);

  const saveCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.product_id);
    let newCart;
    if (existing) {
      newCart = cart.map(item =>
        item.id === product.product_id ? { ...item, quantity: item.quantity + 1 } : item
      );
    } else {
      newCart = [...cart, { 
        id: product.product_id, 
        name: product.product_name, 
        price: product.price, 
        quantity: 1 
      }];
    }
    saveCart(newCart);
    // Always open the cart when an item is added
    setIsCartOpen(true);
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) {
      removeItem(productId);
      return;
    }
    const newCart = cart.map(item =>
      item.id === productId ? { ...item, quantity } : item
    );
    saveCart(newCart);
  };

  const removeItem = (productId) => {
    const newCart = cart.filter(item => item.id !== productId);
    saveCart(newCart);
  };

  const toggleCart = () => {
    setIsCartOpen(!isCartOpen);
  };

  const schedulePickup = (orderItems, reservationData) => {
    // Clear cart after scheduling pickup (reservation already submitted via API)
    saveCart([]);
    // Note: Don't close cart here - let the confirmation modal handle the flow
    // The cart will close when user clicks outside or continues shopping
  };

  return (
    <AuthProvider>
      <Router>
        <div className="App">
        <main>
          <Routes>
            <Route path="/" element={<Home cart={cart} onAddToCart={addToCart} onCartClick={toggleCart} onUpdateQuantity={updateQuantity} onRemoveItem={removeItem} />} />
            <Route path="/products" element={<Products cart={cart} onAddToCart={addToCart} onCartClick={toggleCart} onUpdateQuantity={updateQuantity} onRemoveItem={removeItem} />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/reservation" element={<ReservationPage />} />
            <Route path="/my-reservations" element={<MyReservations />} />
            <Route path="/database" element={<DatabaseExample />} />
            <Route path="/debug" element={<DebugReservation />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        
        {/* Cart Panel */}
        <Cart 
          cart={cart}
          onUpdateQuantity={updateQuantity}
          onRemoveItem={removeItem}
          onShowCart={toggleCart}
          isCartOpen={isCartOpen}
          onSchedulePickup={schedulePickup}
        />
        
        {/* Overlay when cart is open */}
        {isCartOpen && (
          <div 
            className="cart-overlay"
            onClick={toggleCart}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100vw',
              height: '100vh',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              zIndex: 999,
              cursor: 'pointer'
            }}
          />
        )}
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
