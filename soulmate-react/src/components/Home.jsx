import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { databaseAPI } from '../services/api';
import './Home.css';

// Modern Header Component
const Header = ({ cartCount, onCartClick, user, onLogout }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`header ${isScrolled ? 'scrolled' : ''}`}>
      <div className="nav-container">
        <div className="logo-container">
          <img src="/images/logo.png" alt="Soulmate Korean Food Mart Logo" className="logo-image" />
          <span className="logo-text">Soulmate Korean Food Mart</span>
        </div>
        
        <div className="nav-center">
          <nav className="nav-links">
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/products" className="nav-link">Products</Link>
            <Link to="/about" className="nav-link">Reservations</Link>
          </nav>
        </div>
        
        <div className="nav-right">
          <button onClick={onCartClick} className="cart-btn">
            🛒 Cart ({cartCount})
          </button>
          <Link to="/login" className="cart-btn">
            Login
          </Link>
          {user && (
            <button onClick={onLogout} className="btn-secondary">
              Logout
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

// Modern Product Card Component
const ProductCard = ({ product, onAddToCart, isInCart }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div 
      className="product-card scroll-animation"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="product-image">
        <img src={product.image} alt={product.name} />
        <div className="product-overlay">
          <button className="btn-secondary">Quick View</button>
        </div>
      </div>
      <div className="product-info">
        <span className="product-category">{product.category}</span>
        <h3 className="product-name">{product.name}</h3>
        <p className="product-price">₱{product.price.toLocaleString()}</p>
        <button 
          className={`add-to-cart-btn ${isInCart ? 'disabled' : ''}`}
          onClick={() => onAddToCart(product)}
          disabled={isInCart}
        >
          {isInCart ? 'In Cart' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
};

// Modern Cart Panel Component
const CartPanel = ({ isOpen, onClose, cart, updateQuantity, removeItem }) => {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-500 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-primary">Shopping Cart</h2>
            <button onClick={onClose} className="text-3xl text-gray-500 hover:text-gray-700">&times;</button>
          </div>
        </div>
        <div className="p-6">
          {cart.length === 0 ? (
            <p className="text-gray-500 text-center py-8">Your cart is empty</p>
          ) : (
            <div className="space-y-4">
              {cart.map(item => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <span className="font-medium">{item.name}</span>
                    <div className="flex items-center gap-2 mt-2">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-8 h-8 bg-white rounded-full flex items-center justify-center hover:bg-gray-200">
                        -
                      </button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-8 h-8 bg-white rounded-full flex items-center justify-center hover:bg-gray-200">
                        +
                      </button>
                      <button onClick={() => removeItem(item.id)} className="ml-2 text-red-500 hover:text-red-700 font-medium">
                        Remove
                      </button>
                    </div>
                  </div>
                  <span className="font-bold text-primary">₱{(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Modern Footer Component
const Footer = () => (
  <footer className="footer">
    <div className="container">
      <div className="footer-content">
        <div>
          <h3 className="footer-logo">🇰🇷 Soulmate Korean Food Mart</h3>
          <p className="footer-desc">
            Your destination for authentic Korean groceries and products. Reserve online, pick up in-store!
          </p>
          <div className="footer-desc">
            <strong>Walk-in pickup only, no delivery service.</strong>
          </div>
        </div>
        
        <div>
          <h4 className="footer-title">Store Information</h4>
          <ul className="footer-links">
            <li>
              <a href="https://maps.google.com/?q=4X86+47P,+Gov+Panotes+Ave,+Daet,+4600+Camarines+Norte" target="_blank" rel="noopener noreferrer" className="footer-link">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="footer-icon" style={{ marginRight: '8px' }}>
                  <path d="M12 2C8.134 2 5 5.134 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.866-3.134-7-7-7zm0 9.5c-1.381 0-2.5-1.119-2.5-2.5s1.119-2.5 2.5-2.5 2.5 1.119 2.5 2.5-1.119 2.5-2.5 2.5z"/>
                </svg>
                4X86+47P, Gov Panotes Ave, Daet, 4600 Camarines Norte
              </a>
            </li>
            <li>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="footer-icon" style={{ marginRight: '8px' }}>
                <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
              </svg>
              0963 696 9689
            </li>
            <li>
              <a href="mailto:aleabundo@gmail.com" className="footer-link">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="footer-icon" style={{ marginRight: '8px' }}>
                  <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                </svg>
                aleabundo@gmail.com
              </a>
            </li>
            <li><a href="https://www.facebook.com/soulmateKFM" target="_blank" rel="noopener noreferrer" className="footer-link">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="footer-icon">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </a></li>
          </ul>
        </div>
        
        <div>
          <h4 className="footer-title">Pickup Hours</h4>
          <ul className="footer-links">
            <li>Monday - Sunday: 9:30AM - 7:30PM</li>
          </ul>
        </div>
      </div>
      
      <div className="footer-bottom">
        © 2024 Soulmate Korean Food Mart. Walk-in pickup only, no delivery service.
      </div>
    </div>
  </footer>
);

const categories = [
  { id: 'Instant Noodles & Cups', name: 'Instant Noodles & Cups', icon: '🍜' },
  { id: 'Beverages', name: 'Beverages', icon: '🥤' },
  { id: 'Alcoholic Beverages', name: 'Alcoholic Beverages', icon: '🍶' },
  { id: 'Sauces & Condiments', name: 'Sauces & Condiments', icon: '🫙' },
  { id: 'Rice, Grains & Noodles', name: 'Rice, Grains & Noodles', icon: '🍚' },
  { id: 'Kimchi & Pickled Products', name: 'Kimchi & Pickled Products', icon: '🥬' },
  { id: 'Seaweed & Sushi Essentials', name: 'Seaweed & Sushi Essentials', icon: '🍣' },
  { id: 'Frozen Foods', name: 'Frozen Foods', icon: '❄️' },
  { id: 'Kitchen & Store Supplies', name: 'Kitchen & Store Supplies', icon: '🔧' },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const heroRef = useRef(null);
  const featuresRef = useRef(null);
  const categoriesRef = useRef(null);
  const productsRef = useRef(null);

  useEffect(() => {
    loadData();
    setupScrollAnimation();
  }, []);

  // Scroll Animation Setup
  const setupScrollAnimation = useCallback(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    const elements = document.querySelectorAll('.scroll-animation');
    elements.forEach(el => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const loadData = async () => {
    try {
      const result = await databaseAPI.getProducts();
      if (result.success) {
        const formattedProducts = result.data.data.map(product => ({
          id: product.product_id,
          name: product.product_name,
          price: parseFloat(product.price),
          stock: product.stock,
          category: getCategoryName(product.category_id),
          image: getProductImage(product.product_name),
          description: `${product.product_name} - Premium Korean product`,
          status: product.status
        }));
        setProducts(formattedProducts);
      } else {
        console.error('Failed to fetch products:', result.error);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const getCategoryName = (categoryId) => {
    const categories = {
      1: 'Instant Noodles & Cups',
      2: 'Beverages',
      3: 'Alcoholic Beverages',
      4: 'Sauces & Condiments',
      5: 'Rice, Grains & Noodles',
      6: 'Kimchi & Pickled Products',
      7: 'Seaweed & Sushi Essentials',
      8: 'Frozen Foods',
      9: 'Kitchen & Store Supplies'
    };
    return categories[categoryId] || 'General';
  };

  const getProductImage = (productName) => {
    const imageMap = {
      'Nongshim': 'https://images.unsplash.com/photo-1517686469429-8bdb88b9f907?w=800&auto=format&fit=crop',
      'Lotte': 'https://images.unsplash.com/photo-1514326640560-7d063ef2aed5?w=800&auto=format&fit=crop',
      'Jinro': 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=800&auto=format&fit=crop',
      'Suzuka': 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800&auto=format&fit=crop',
      'Ottogi': 'https://images.unsplash.com/photo-1517686469429-8bdb88b9f907?w=800&auto=format&fit=crop',
      'Samyang': 'https://images.unsplash.com/photo-1514326640560-7d063ef2aed5?w=800&auto=format&fit=crop',
      'Kikkoman': 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=800&auto=format&fit=crop',
      'Kewpie': 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800&auto=format&fit=crop',
      'Beksul': 'https://images.unsplash.com/photo-1517686469429-8bdb88b9f907?w=800&auto=format&fit=crop',
      'Yopokki': 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=800&auto=format&fit=crop'
    };
    
    for (const [key, value] of Object.entries(imageMap)) {
      if (productName.includes(key)) {
        return value;
      }
    }
    
    return 'https://images.unsplash.com/photo-1517686469429-8bdb88b9f907?w=800&auto=format&fit=crop';
  };

  const saveCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    let newCart;
    if (existing) {
      newCart = cart.map(item =>
        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      );
    } else {
      newCart = [...cart, { ...product, quantity: 1 }];
    }
    saveCart(newCart);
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

  const handleLogout = () => {
    setUser(null);
    setCart([]);
    localStorage.removeItem('cart');
  };

  const featuredProducts = products.slice(0, 8);

  return (
    <div className="min-h-screen">
      <Header
        cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
        onCartClick={() => setIsCartOpen(true)}
        user={user}
        onLogout={handleLogout}
      />

      {/* Modern Hero Section */}
      <section className="hero" ref={heroRef}>
        <div className="hero-content">
          <div className="hero-badge">
            <span>🛍️</span>
            Reserve Online, Pick Up In-Store
          </div>
          <h1 className="hero-title">Authentic Korean</h1>
          <h1 className="hero-title">Groceries & More</h1>
          <p className="hero-subtitle">
            Browse our selection of premium Korean products. Reserve your items and schedule a convenient pickup time.
          </p>
          <div className="hero-buttons">
            <Link to="/products" className="btn btn-primary">
              Browse Products →
            </Link>
          </div>
        </div>
        <div className="hero-image">
          <img 
            src="/images/store.jpg" 
            alt="Korean food products" 
          />
        </div>
      </section>

      {/* Modern Features Section */}
      <section className="features" ref={featuresRef}>
        <div className="container">
          <div className="section-title">
          </div>
          <div className="features-grid">
            <div className="feature-card scroll-animation">
              <div className="feature-icon">🚶‍♂️</div>
              <h3 className="feature-title">Walk-in Only</h3>
              <p className="feature-desc">No delivery, just pickup. Fresh products ready when you are.</p>
            </div>
            <div className="feature-card scroll-animation">
              <div className="feature-icon">📅</div>
              <h3 className="feature-title">Easy Scheduling</h3>
              <p className="feature-desc">Pick your time slot and we'll have everything ready for you.</p>
            </div>
            <div className="feature-card scroll-animation">
              <div className="feature-icon">📦</div>
              <h3 className="feature-title">Reserve Items</h3>
              <p className="feature-desc">We'll hold them for you. No more sold-out disappointments.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Modern Categories Section */}
      <section className="categories" ref={categoriesRef}>
        <div className="container">
          <div className="section-title">
            <h2>Shop by Category</h2>
            <p>Explore our wide selection of Korean products</p>
          </div>
          <div className="categories-grid">
            {categories.map((cat, i) => (
              <div key={cat.id} className="category-card scroll-animation">
                <span className="category-icon">{cat.icon}</span>
                <h4 className="category-name">{cat.name}</h4>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Modern Products Section */}
      <section className="products" ref={productsRef}>
        <div className="container">
          <div className="section-title">
            <h2>Featured Products</h2>
            <p>Popular items from our store</p>
          </div>
          <div className="products-grid">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={addToCart}
                isInCart={cart.some(item => item.id === product.id)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Modern CTA Section */}
      <section className="cta">
        <div className="container">
          <h2>Ready to Reserve Your Items?</h2>
          <p>Browse our full catalog, add items to your cart, and schedule a convenient pickup time.</p>
          <Link to="/products" className="btn btn-primary">
            Start Shopping
          </Link>
        </div>
      </section>

      <Footer />

      <CartPanel
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        updateQuantity={updateQuantity}
        removeItem={removeItem}
      />
    </div>
  );
}
