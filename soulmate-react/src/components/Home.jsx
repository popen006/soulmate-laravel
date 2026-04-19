import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { databaseAPI } from '../services/api';
import Cart from './Cart';
import LoginModal from './LoginModal';
import { useAuth } from '../context/AuthContext';
import './Home.css';

// Modern Header Component
const Header = ({ cartCount, onCartClick, onLogout }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLoginClick = (e) => {
    e.preventDefault();
    setIsLoginModalOpen(true);
  };

  const handleLogout = () => {
    logout();
    onLogout();
  };

  const handleLoginSuccess = () => {
    setIsLoginModalOpen(false);
  };

  const isActiveLink = (path) => {
    return location.pathname === path;
  };

  return (
    <>
      <header className={`header ${isScrolled ? 'scrolled' : ''}`}>
        <div className="nav-container">
          <div className="logo-container">
            <img src="/images/logo.png" alt="Soulmate Korean Food Mart Logo" className="logo-image" />
            <span className="logo-text">Soulmate Korean Food Mart</span>
          </div>
          
          <div className="nav-center">
            <nav className="nav-links">
              <Link to="/" className={`nav-link ${isActiveLink('/') ? 'active' : ''}`}>Home</Link>
              <Link to="/products" className={`nav-link ${isActiveLink('/products') ? 'active' : ''}`}>Products</Link>
              <Link to="/my-reservations" className={`nav-link ${isActiveLink('/my-reservations') ? 'active' : ''}`}>My Reservations</Link>
            </nav>
          </div>
          
          <div className="nav-right">
            <button onClick={onCartClick} className="cart-btn">
              🛒 Cart ({cartCount})
            </button>
            {user ? (
              <>
                <span className="user-welcome">Welcome, {user.full_name}!</span>
                <button onClick={handleLogout} className="logout-btn">
                  Logout
                </button>
              </>
            ) : (
              <button onClick={handleLoginClick} className="login-btn">
                Login
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Login Modal */}
      <LoginModal 
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </>
  );
};

// Modern Product Card Component
const ProductCard = ({ product, onAddToCart, isInCart }) => {
  const [isHovered, setIsHovered] = useState(false);

  const getProductImage = (product) => {
    // Use image_path from API response if available, otherwise fallback to name-based mapping
    if (product.image_path) {
      return product.image_path;
    }
    
    // Fallback mapping for products without image_path - using same images as Products page
    const productImages = {
      'Nongshim Shin Ramyun': '/images/products/nongbu-noodles.jpg',
      'Nongshim Shin Ramyun Gourmet Spicy 120g': '/images/products/nongbu-noodles.jpg',
      'Lotte Milkis Original 250ml': '/images/products/milkis-original.jpg',
      'Jinro Peach Soju': '/images/products/jinro-peach.jpg',
      'Suzuka Teriyaki Sauce': '/images/products/suzuka-teriyaki.jpg',
      'Beksul Pork Galbi Sauce': '/images/products/beksul-galbi.jpg',
      'Beksul Pork Galbi Sauce 290g': '/images/products/beksul-galbi.jpg',
      'Beksul Korean BBQ Pork Galbi Sauce': '/images/products/beksul-bbq-galbi.jpg',
      'Beksul Korean BBQ Pork Galbi Sauce 290g': '/images/products/beksul-bbq-galbi.jpg',
      'Beksul Korean Bulgogi Sauce Beef': '/images/products/beksul-bulgogi-beef.jpg',
      'Beksul Spicy Bulgogi Sauce Pork': '/images/products/beksul-bulgogi-pork.jpg',
      'Lotte Luncheon Meat': '/images/products/butane-gas.jpg',
      'Japanese Rice': '/images/products/japanese-rice.jpg',
      'Nongbu Glass Noodles': '/images/products/nongbu-noodles.jpg',
      'White Sesame Seed': '/images/products/white-sesame.jpg',
      'Black Sesame Seeds': '/images/products/black-sesame.jpg',
      'Shiitake Mushrooms': '/images/products/shiitake-mushroom.jpg',
      'Homemade Kimchi': '/images/products/homemade-kimchi.jpg',
      'Hanul Danmuji Korean Yellow Pickled Radish': '/images/products/hanul-danmuji.jpg',
      'Yun Shan Ban Danmuji Strips': '/images/products/yun-shan-danmuji.jpg',
      'Ifuki Yaki Sushi Nori': '/images/products/ifuki-nori.jpg',
      'Bonito Flakes Katsuobushi': '/images/products/bonito-flakes.jpg',
      'Sundori Wasabi Powder': '/images/products/sundori-wasabi.jpg',
      'Fat & Thin Spring Roll Rice Paper': '/images/products/spring-roll-fat.jpg',
      'Yopokki Sweet & Spicy Topokki': '/images/products/yopokki-sweet-spicy.jpg',
      'Yopokki Cheese Topokki Rice Cake Pouch': '/images/products/yopokki-cheese.jpg',
      'NK Max Safe Butane Gas': '/images/products/butane-gas.jpg',
      'Bamboo Sushi Rolling Mat': '/images/products/bamboo-mat.jpg'
    };
    
    const image = productImages[product.product_name] || '/images/products/default.jpg';
    
    // Debug logging to see what product names are being used
    if (product.product_name && product.product_name.toLowerCase().includes('beksul')) {
      console.log('🔍 Beksul product found:', {
        name: product.product_name,
        mappedImage: image,
        availableImages: Object.keys(productImages).filter(key => key.toLowerCase().includes('beksul'))
      });
    }
    
    return image;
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

  return (
    <div 
      className="product-card scroll-animation"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="product-image">
        <img 
          src={getProductImage(product)} 
          alt={product.product_name}
          className="product-image"
          onError={(e) => {
            e.target.src = '/images/products/default.jpg';
          }}
        />
        <div className="product-overlay">
          <button className="btn-secondary">Quick View</button>
        </div>
      </div>
      <div className="product-info">
        <span className="product-category">{getCategoryName(product.category_id)}</span>
        <h3 className="product-name">{product.product_name}</h3>
        <p className="product-price">₱{product.price.toLocaleString()}</p>
        <div className="product-meta">
          <span className="product-stock">Stock: {product.stock}</span>
          <span className={`product-status ${product.status === 'Active' ? 'status-active' : 'status-inactive'}`}>
            {product.status}
          </span>
        </div>
        <button 
          className={`add-to-cart-btn ${isInCart ? 'disabled' : ''}`}
          onClick={() => onAddToCart(product)}
          disabled={isInCart || product.stock <= 0}
        >
          {isInCart ? 'In Cart' : product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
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
          <h3 className="footer-logo" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img src="/images/logo.png" alt="Soulmate Korean Food Mart Logo" style={{ width: '40px', height: '40px', flexShrink: '0' }} />
            <span style={{ display: 'inline-block', verticalAlign: 'middle', fontSize: '1.2rem', whiteSpace: 'nowrap' }}>Soulmate Korean Food Mart</span>
          </h3>
          <p className="footer-desc">
            Your destination for authentic Korean groceries and products. Reserve online, pick up in-store!
          </p>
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
            <li>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <a href="https://www.facebook.com/soulmateKFM" target="_blank" rel="noopener noreferrer" className="footer-link" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', color: 'inherit' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="footer-icon">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                  <span style={{ fontWeight: '600', fontSize: '1rem' }}>Soulmate Korean Food Mart</span>
                </a>
              </div>
            </li>
          </ul>
        </div>
        
        <div>
          <h4 className="footer-title">Open Hours</h4>
          <ul className="footer-links">
            <li>Monday - Sunday: 8:00AM - 8:00PM</li>
          </ul>
        </div>
      </div>
      
      <div className="footer-bottom">
        © 2026 Soulmate Korean Food Mart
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

export default function Home({ cart, onAddToCart, onCartClick, onUpdateQuantity, onRemoveItem }) {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [hoveredProduct, setHoveredProduct] = useState(null);
  const heroRef = useRef(null);
  const featuresRef = useRef(null);
  const categoriesRef = useRef(null);
  const productsRef = useRef(null);

  useEffect(() => {
    loadData();
    setupScrollAnimation();
  }, []);

  // Use the props passed from App.jsx for cart operations
  const handleUpdateQuantity = (productId, quantity) => {
    if (onUpdateQuantity) {
      onUpdateQuantity(productId, quantity);
    }
  };

  const handleRemoveItem = (productId) => {
    if (onRemoveItem) {
      onRemoveItem(productId);
    }
  };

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
      console.log('🎯 Attempting to fetch most bought products...');
      
      // Try to get most bought products first
      const mostBoughtResult = await databaseAPI.getMostBoughtProducts();
      console.log('🎯 Most bought result:', mostBoughtResult);
      
      if (mostBoughtResult.success && mostBoughtResult.data && mostBoughtResult.data.data && mostBoughtResult.data.data.length > 0) {
        console.log('🎯 Using most bought products for featured items');
        
        // Get the full product details to include image mappings
        const productsResult = await databaseAPI.getProducts();
        console.log('📦 Products result:', productsResult);
        
        if (productsResult.success && productsResult.data && productsResult.data.data) {
          // Create a map of products by ID for quick lookup
          const productMap = new Map();
          productsResult.data.data.forEach(product => {
            productMap.set(product.product_id, product);
          });
          
          // Merge most bought data with full product details
          const featuredProducts = mostBoughtResult.data.data.map(mostBought => {
            const fullProduct = productMap.get(mostBought.product_id);
            if (fullProduct) {
              // Combine the most bought data with full product details
              return {
                ...fullProduct,
                // Keep any transaction-specific data if needed
                transaction_count: mostBought.transaction_count || 0
              };
            }
            return null;
          }).filter(product => product !== null); // Remove any products not found in products table
          
          // Remove duplicates and limit Beksul products to only 1
          const uniqueProducts = [];
          const seenIds = new Set();
          let beksulCount = 0;
          
          for (const product of featuredProducts) {
            if (!seenIds.has(product.product_id)) {
              // Check if this is a Beksul product
              const isBeksul = product.product_name && product.product_name.toLowerCase().includes('beksul');
              
              // Only add Beksul products if we haven't reached the limit of 1
              if (isBeksul && beksulCount >= 1) {
                continue; // Skip this Beksul product
              }
              
              seenIds.add(product.product_id);
              uniqueProducts.push(product);
              
              // Increment Beksul counter if this is a Beksul product
              if (isBeksul) {
                beksulCount++;
              }
            }
          }
          
          // If we don't have enough unique products, fill with regular products (excluding additional Beksul products)
          if (uniqueProducts.length < 8) {
            const allProducts = productsResult.data.data;
            const remainingProducts = allProducts.filter(p => !seenIds.has(p.product_id));
            // Filter out Beksul products from remaining products to maintain diversity
            const nonBeksulProducts = remainingProducts.filter(p => 
              !(p.product_name && p.product_name.toLowerCase().includes('beksul'))
            );
            const additionalProducts = nonBeksulProducts.slice(0, 8 - uniqueProducts.length);
            uniqueProducts.push(...additionalProducts);
          }
          
          console.log('🎯 Featured products with full details:', uniqueProducts);
          setProducts(uniqueProducts);
          setIsLoading(false);
        } else {
          console.error('Failed to fetch products for image mappings:', productsResult.error);
          // Fallback to most bought products as-is
          setProducts(mostBoughtResult.data.data);
          setIsLoading(false);
        }
      } else {
        console.log('📦 No most bought products found or API failed, falling back to regular products');
        // Fallback to regular products if no transaction data
        const result = await databaseAPI.getProducts();
        if (result.success && result.data && result.data.data) {
          setProducts(result.data.data);
          setIsLoading(false);
        } else {
          console.error('Failed to fetch products:', result.error);
          setIsLoading(false);
        }
      }
    } catch (error) {
      console.error('Error fetching featured products:', error);
      // Fallback to regular products
      try {
        const result = await databaseAPI.getProducts();
        if (result.success && result.data && result.data.data) {
          setProducts(result.data.data);
          setIsLoading(false);
        } else {
          console.error('Failed to fetch fallback products:', result.error);
          setIsLoading(false);
        }
      } catch (fallbackError) {
        console.error('Failed to fetch fallback products:', fallbackError);
        setIsLoading(false);
      }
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

  const getProductImage = (product) => {
    // Use image_path from API response if available, otherwise fallback to name-based mapping
    if (product.image_path) {
      return product.image_path;
    }
    
    // Fallback mapping for products without image_path - using same images as Products page
    const productImages = {
      // Nongshim variants
      'nongshim shin ramyun': '/images/products/nongbu-noodles.jpg',
      'nongshim shin ramyun gourmet spicy 120g': '/images/products/nongbu-noodles.jpg',
      
      // Lotte Milkis variants
      'lotte milkis original 250ml': '/images/products/milkis-original.jpg',
      
      // Jinro variants
      'jinro peach soju': '/images/products/jinro-peach.jpg',
      
      // Suzuka variants
      'suzuka teriyaki sauce': '/images/products/suzuka-teriyaki.jpg',
      
      // Beksul variants - using lowercase to match Products.jsx approach
      'beksul pork galbi sauce': '/images/products/beksul-galbi.jpg',
      'beksul pork galbi sauce 290g': '/images/products/beksul-galbi.jpg',
      'beksul korean bbq pork galbi sauce': '/images/products/beksul-bbq-galbi.jpg',
      'beksul korean bbq pork galbi sauce 290g': '/images/products/beksul-bbq-galbi.jpg',
      'beksul korean bulgogi sauce beef': '/images/products/beksul-bulgogi-beef.jpg',
      'beksul korean bulgogi sauce beef 290g': '/images/products/beksul-bulgogi-beef.jpg',
      'beksul spicy bulgogi sauce pork': '/images/products/beksul-bulgogi-pork.jpg',
      'beksul spicy bulgogi sauce pork 290g': '/images/products/beksul-bulgogi-pork.jpg',
      
      // Other products
      'lotte luncheon meat': '/images/products/butane-gas.jpg',
      'japanese rice': '/images/products/japanese-rice.jpg',
      'nongbu glass noodles': '/images/products/nongbu-noodles.jpg',
      'white sesame seed': '/images/products/white-sesame.jpg',
      'black sesame seeds': '/images/products/black-sesame.jpg',
      'shiitake mushrooms': '/images/products/shiitake-mushroom.jpg',
      'homemade kimchi': '/images/products/homemade-kimchi.jpg',
      'hanul danmuji korean yellow pickled radish': '/images/products/hanul-danmuji.jpg',
      'yun shan ban danmuji strips': '/images/products/yun-shan-danmuji.jpg',
      'ifuki yaki sushi nori': '/images/products/ifuki-nori.jpg',
      'bonito flakes katsuobushi': '/images/products/bonito-flakes.jpg',
      'sundori wasabi powder': '/images/products/sundori-wasabi.jpg',
      'fat & thin spring roll rice paper': '/images/products/spring-roll-fat.jpg',
      'yopokki sweet & spicy topokki': '/images/products/yopokki-sweet-spicy.jpg',
      'yopokki cheese topokki rice cake pouch': '/images/products/yopokki-cheese.jpg',
      'nk max safe butane gas': '/images/products/butane-gas.jpg',
      'bamboo sushi rolling mat': '/images/products/bamboo-mat.jpg'
    };
    
    // Convert product name to lowercase for matching (same approach as Products.jsx)
    const lowerName = product.product_name.toLowerCase();
    const image = productImages[lowerName] || '/images/products/default.jpg';
    
    // Debug logging to see what product names are being used
    if (product.product_name && product.product_name.toLowerCase().includes('beksul')) {
      console.log('🔍 Beksul product found:', {
        originalName: product.product_name,
        lowerName: lowerName,
        mappedImage: image,
        availableImages: Object.keys(productImages).filter(key => key.includes('beksul'))
      });
    }
    
    return image;
  };


  // Process featured products: only 1 Beksul variant, replace other Beksul products with different items
  const featuredProducts = React.useMemo(() => {
    // First, get 8 products from the list
    const sliced = products.slice(0, 12); // Get more to have replacements available
    
    // Find the first Beksul product
    const firstBeksulIndex = sliced.findIndex(p => 
      p.product_name && p.product_name.toLowerCase().includes('beksul')
    );
    
    // Get all non-Beksul products as potential replacements
    const nonBeksulProducts = sliced.filter(p => 
      !p.product_name || !p.product_name.toLowerCase().includes('beksul')
    );
    
    // Build the final featured products list
    const result = [];
    let beksulAdded = false;
    
    for (const product of sliced) {
      if (result.length >= 8) break;
      
      const isBeksul = product.product_name && product.product_name.toLowerCase().includes('beksul');
      
      if (isBeksul) {
        if (!beksulAdded) {
          // Add the first Beksul product
          result.push(product);
          beksulAdded = true;
        }
        // Skip other Beksul products - they will be replaced with non-Beksul products
      } else {
        // Add non-Beksul products
        result.push(product);
      }
    }
    
    // If we still don't have 8 products, fill with more non-Beksul products from the full list
    if (result.length < 8) {
      const additionalNonBeksul = products.filter(p => 
        !p.product_name || !p.product_name.toLowerCase().includes('beksul')
      ).filter(p => 
        !result.some(r => r.product_id === p.product_id)
      );
      
      for (const product of additionalNonBeksul) {
        if (result.length >= 8) break;
        result.push(product);
      }
    }
    
    return result.slice(0, 8);
  }, [products]);
  
  // Debug logging to see what products are in featured products
  useEffect(() => {
    if (featuredProducts.length > 0) {
      console.log('🔍 Featured Products:', featuredProducts.map(p => ({
        id: p.product_id,
        name: p.product_name,
        category: p.category_id
      })));
      
      // Check for Beksul products specifically
      const beksulProducts = featuredProducts.filter(p => 
        p.product_name && p.product_name.toLowerCase().includes('beksul')
      );
      console.log('🔍 Beksul Products in Featured:', beksulProducts.map(p => ({
        id: p.product_id,
        name: p.product_name
      })));
    }
  }, [featuredProducts]);

  return (
    <div className="min-h-screen">
      <Header
        cartCount={cart.length}
        onCartClick={() => setIsCartOpen(true)}
        onLogout={() => {}}
      />

      {/* Modern Hero Section */}
      <section className="hero" ref={heroRef}>
        <div className="hero-content">
          <div className="hero-badge">
            <span>🛍️</span>
            Reserve Online, Pick Up In-Store
          </div>
          <div className="hero-text">
            <h1 className="hero-title">Authentic Korean</h1>
            <h1 className="hero-title">Groceries & More</h1>
          </div>
          <div className="hero-description">
            Discover a variety of Korean products, from instant noodles to sauces and snacks. Reserve online and pick up at your convenience!
          </div>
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
              <h3 className="feature-title">Personal Pickup</h3>
              <p className="feature-desc">Fresh products ready when you arrive. Convenient pickup service available.</p>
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
              <Link 
                key={cat.id} 
                to={`/products?category=${encodeURIComponent(cat.name)}`} 
                className="category-card scroll-animation"
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                <div className="category-icon-wrapper">
                  <span className="category-icon">{cat.icon}</span>
                </div>
                <h4 className="category-name">{cat.name}</h4>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Modern Products Section */}
      <section className="featured-products" ref={productsRef}>
        <div className="container">
          <div className="section-title">
            <h2>Featured Products</h2>
            <p>Popular items from our store</p>
          </div>
          <div className="products-grid" style={{ 
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '10px',
            backgroundColor: 'white',
            padding: '10px',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            width: '100%',
            maxWidth: '800px',
            margin: '0 auto',
            justifyContent: 'center'
          }}>
            {isLoading ? (
              <div className="loading-products">
                <div className="loading-spinner"></div>
                <p>Loading featured products...</p>
              </div>
            ) : featuredProducts.length > 0 ? (
              featuredProducts.map((product) => (
                <div key={product.product_id} style={{
                  border: '1px solid #ddd',
                  padding: '15px',
                  borderRadius: '8px',
                  backgroundColor: '#fff',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  animation: 'fadeInUp 0.6s ease-out forwards',
                  opacity: '0',
                  transform: 'translateY(20px)'
                }}>
                  {/* Product Image with Zoom Animation */}
                  <div 
                    style={{
                      width: '320px',
                      height: '300px',
                      overflow: 'hidden',
                      borderRadius: '6px',
                      marginBottom: '10px',
                      backgroundColor: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={() => setHoveredProduct(product.product_id)}
                    onMouseLeave={() => setHoveredProduct(null)}
                  >
                    <img 
                      src={getProductImage(product)} 
                      alt={product.product_name}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                        transform: hoveredProduct === product.product_id ? 'scale(1.15)' : 'scale(1)'
                      }}
                    />
                  </div>
                  
                  {/* Product Information */}
                  <div style={{ flex: 1, textAlign: 'left', width: '320px' }}>
                    <h4 style={{ 
                      margin: '0 0 8px 0', 
                      fontSize: '1.1rem', 
                      color: 'saddlebrown',
                      fontWeight: '700',
                      textAlign: 'left'
                    }}>
                      {product.product_name}
                    </h4>
                    
                    <p style={{ 
                      margin: '4px 0', 
                      fontSize: '1.1rem', 
                      color: '#8B4513',
                      fontWeight: '800',
                      textAlign: 'left'
                    }}>
                      ₱{product.price.toLocaleString()}
                    </p>
                  </div>
                  
                  {/* Add to Cart Button */}
                  <div style={{ marginTop: '10px', width: '320px' }}>
                    <button 
                      onClick={() => onAddToCart(product)}
                      disabled={product.status !== 'active'}
                      style={{
                        width: '100%',
                        padding: '10px',
                        backgroundColor: product.status !== 'active' ? '#ccc' : '#8B4513',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        fontWeight: '700',
                        cursor: product.status !== 'active' ? 'not-allowed' : 'pointer',
                        fontSize: '0.9rem',
                        transition: 'background-color 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        if (product.status === 'active') {
                          e.target.style.backgroundColor = '#654321';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (product.status === 'active') {
                          e.target.style.backgroundColor = '#8B4513';
                        }
                      }}
                    >
                      {product.status !== 'active' ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-products" style={{
                gridColumn: '1 / -1',
                textAlign: 'center',
                padding: '40px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px',
                border: '2px dashed #dee2e6'
              }}>
                <div className="no-products-icon" style={{ fontSize: '3rem', marginBottom: '10px' }}>📦</div>
                <h3 style={{ margin: '0 0 10px 0', color: '#6c757d' }}>No featured products available</h3>
                <p style={{ margin: '0', color: '#6c757d' }}>Try browsing our full catalog instead.</p>
              </div>
            )}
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

      <Cart 
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onShowCart={() => setIsCartOpen(false)}
        isCartOpen={isCartOpen}
        onSchedulePickup={() => {}}
      />
      
      {/* Overlay when cart is open */}
      {isCartOpen && (
        <div 
          className="cart-overlay"
          onClick={() => setIsCartOpen(false)}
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
  );
}
