import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { databaseAPI } from '../services/api';
import LoginModal from './LoginModal';
import { useAuth } from '../context/AuthContext';
import './Products.css';

const Products = ({ cart, onAddToCart, onCartClick }) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const productsRef = useRef(products);

  const handleLoginClick = (e) => {
    e.preventDefault();
    setIsLoginModalOpen(true);
  };

  const handleLogout = () => {
    logout();
  };

  const handleLoginSuccess = () => {
    setIsLoginModalOpen(false);
  };

  const isActiveLink = (path) => {
    return location.pathname === path;
  };

  // Load categories on mount
  useEffect(() => {
    loadCategories();
  }, []);

  // Keep ref updated with latest products
  useEffect(() => {
    productsRef.current = products;
  }, [products]);

  // Load products - always fetch to ensure products are shown
  useEffect(() => {
    loadProducts();
  }, []);

  // Load inventory and merge with products
  useEffect(() => {
    loadInventory();
  }, []);

  // Handle URL parameters for category filtering
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const categoryParam = urlParams.get('category');
    
    if (categoryParam) {
      const categoryMap = {
        'Instant Noodles & Cups': 1,
        'Beverages': 3,
        'Alcoholic Beverages': 4,
        'Sauces & Condiments': 5,
        'Rice, Grains & Noodles': 6,
        'Kimchi & Pickled Products': 7,
        'Seaweed & Sushi Essentials': 8,
        'Frozen Foods': 9,
        'Kitchen & Store Supplies': 10
      };
      
      const categoryId = categoryMap[categoryParam];
      if (categoryId) {
        setSelectedCategory(categoryId);
      }
    } else {
      setSelectedCategory('all');
    }
  }, [location.search]);

  // Filter products whenever products, searchTerm, or selectedCategory changes
  useEffect(() => {
    if (products.length > 0) {
      filterProducts(searchTerm, selectedCategory);
    }
  }, [products, searchTerm, selectedCategory]);

  const loadProducts = async () => {
    try {
      console.log('📦 Starting to load products...');
      const result = await databaseAPI.getProducts();
      console.log('📦 Products API result:', result);
      
      if (result.success) {
        console.log('✅ Products loaded successfully:', result.data.data.length);
        // Remove duplicates by product_id
        const uniqueProducts = result.data.data.filter((product, index, self) => 
          index === self.findIndex(p => p.product_id === product.product_id)
        );
        console.log('✅ Products after deduplication:', uniqueProducts.length);
        setProducts(uniqueProducts);
        setFilteredProducts(uniqueProducts);
        
        // If this is cached data, show products immediately
        if (result.fromCache) {
          console.log('📦 Showing cached products immediately');
          setIsLoading(false);
        } else {
          // If inventory hasn't been loaded yet, set loading to false after products load
          if (inventory.length === 0) {
            setIsLoading(false);
          }
        }
      } else {
        console.error('❌ Failed to fetch products:', result.error);
        setIsLoading(false);
      }
    } catch (error) {
      console.error('💥 Error loading products:', error);
      setIsLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const result = await databaseAPI.getCategories();
      if (result.success) {
        setCategories(result.data.data);
      } else {
        console.error('Failed to fetch categories:', result.error);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const loadInventory = async () => {
    try {
      const result = await databaseAPI.getInventory();
      if (result.success) {
        setInventory(result.data.data);
        mergeInventoryWithProducts(result.data.data);
      } else {
        console.error('Failed to fetch inventory:', result.error);
      }
    } catch (error) {
      console.error('Error loading inventory:', error);
    }
  };

  const mergeInventoryWithProducts = (inventoryData) => {
    console.log('📦 Merging inventory data with products...');
    console.log('📦 Inventory data:', inventoryData.length, 'records');
    console.log('📦 Current products:', productsRef.current.length);
    
    // Use the ref to get the latest products
    const currentProducts = productsRef.current;
    
    if (currentProducts.length === 0) {
      console.log('📦 No products to merge with inventory yet');
      setIsLoading(false);
      return;
    }
    
    // Create a map to track the latest inventory record for each product
    const latestInventoryMap = {};
    
    // Process all inventory records and keep only the latest one for each product
    inventoryData.forEach(item => {
      const productId = item.product_id;
      const transactionDate = new Date(item.transaction_date);
      
      // If this is the first record for this product or if this record is more recent
      if (!latestInventoryMap[productId] || transactionDate > new Date(latestInventoryMap[productId].transaction_date)) {
        latestInventoryMap[productId] = item;
      }
    });

    console.log('📦 Latest inventory map:', latestInventoryMap);

    // Update products with the latest inventory stock data
    const updatedProducts = currentProducts.map(product => {
      const inventoryRecord = latestInventoryMap[product.product_id];
      const newStock = inventoryRecord ? inventoryRecord.current_stock : product.stock;
      
      console.log(`📦 Product ${product.product_id} (${product.product_name}):`, {
        originalStock: product.stock,
        inventoryStock: inventoryRecord?.current_stock,
        finalStock: newStock
      });
      
      return {
        ...product,
        stock: newStock
      };
    });

    console.log('📦 Updated products:', updatedProducts.map(p => ({ id: p.product_id, name: p.product_name, stock: p.stock })));

    setProducts(updatedProducts);
    setIsLoading(false);
  };

  const handleCategoryChange = (categoryId) => {
    setSelectedCategory(categoryId);
  };

  const handleSearchChange = (term) => {
    setSearchTerm(term);
  };

  const filterProducts = (searchTerm, category) => {
    let filtered = products;

    // Filter by category
    if (category !== 'all') {
      filtered = filtered.filter(product => product.category_id === category);
    }

    // Filter by search term
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(product =>
        product.product_name.toLowerCase().includes(searchLower) ||
        product.barcode?.toLowerCase().includes(searchLower) ||
        product.remarks?.toLowerCase().includes(searchLower)
      );
    }

    // Remove duplicates from filtered results as well
    const uniqueFiltered = filtered.filter((product, index, self) => 
      index === self.findIndex(p => p.product_id === product.product_id)
    );
    
    setFilteredProducts(uniqueFiltered);
  };

  const getCategoryName = (categoryId) => {
    const categories = {
      1: 'Instant Noodles & Cups',
      3: 'Beverages',
      4: 'Alcoholic Beverages',
      5: 'Sauces & Condiments',
      6: 'Rice, Grains & Noodles',
      7: 'Kimchi & Pickled Products',
      8: 'Seaweed & Sushi Essentials',
      9: 'Frozen Foods',
      10: 'Kitchen & Store Supplies'
    };
    return categories[categoryId] || 'General';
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
      'beksul pork galbi sauce': '/images/products/beksul-galbi.jpg',
      'beksul pork galbi sauce 290g': '/images/products/beksul-galbi.jpg',
      'beksul korean bbq pork galbi sauce': '/images/products/beksul-bbq-galbi.jpg',
      'beksul korean bbq pork galbi sauce 290g': '/images/products/beksul-bbq-galbi.jpg',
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
    <div className="min-h-screen" style={{ backgroundColor: 'whitesmoke' }}>
      {/* Header */}
      <header className="header">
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
              🛒 Cart ({cart.length})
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

      {/* Search Section */}
      <div className="search-section">
        <div className="container">
          <div className="search-container">
            <h1>Our Products</h1>
            <p className="search-subtitle">Browse and reserve your favorite Korean products</p>
            <form onSubmit={(e) => { e.preventDefault(); }} className="search-form">
              <div className="search-input-group">
                <input
                  type="text"
                  placeholder="Search products by name..."
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="search-input"
                  style={{
                    backgroundColor: 'white',
                    color: 'saddlebrown',
                    border: '2px solid #ddd',
                    borderRadius: '6px',
                    padding: '12px 16px',
                    fontSize: '1rem',
                    width: '100%',
                    outline: 'none',
                    transition: 'border-color 0.2s ease'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#8B4513';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#ddd';
                  }}
                />
                <button type="submit" className="search-btn">
                  🔍 Search
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main>
        <div className="container">
          <div className="products-layout">
            {/* Sidebar */}
            <div className="categories-sidebar">
              <div className="sidebar-header">
                <h3>Categories</h3>
              </div>
              <div className="categories-list">
                <button
                  className={`category-item ${selectedCategory === 'all' ? 'active' : ''}`}
                  onClick={() => handleCategoryChange('all')}
                >
                  <span className="category-icon">🛍️</span>
                  <span className="category-name">All Products</span>
                  <span className="category-count">{products.length}</span>
                </button>
                
                {[
                  { id: 1, name: 'Instant Noodles & Cups', icon: '🍜' },
                  { id: 3, name: 'Beverages', icon: '🥤' },
                  { id: 4, name: 'Alcoholic Beverages', icon: '🍶' },
                  { id: 5, name: 'Sauces & Condiments', icon: '🫙' },
                  { id: 6, name: 'Rice, Grains & Noodles', icon: '🍚' },
                  { id: 7, name: 'Kimchi & Pickled Products', icon: '🥬' },
                  { id: 8, name: 'Seaweed & Sushi Essentials', icon: '🍣' },
                  { id: 9, name: 'Frozen Foods', icon: '❄️' },
                  { id: 10, name: 'Kitchen & Store Supplies', icon: '🔧' }
                ].map(category => (
                  <button
                    key={category.id}
                    className={`category-item ${selectedCategory === category.id ? 'active' : ''}`}
                    onClick={() => handleCategoryChange(category.id)}
                  >
                    <span className="category-icon">{category.icon}</span>
                    <span className="category-name">{category.name}</span>
                    <span className="category-count">{products.filter(p => p.category_id === category.id).length}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Main Content Area */}
            <div className="products-main" style={{ marginLeft: '-290px', width: 'calc(100% + 20px)' }}>
              {/* Products Grid */}
              {isLoading ? (
                <div className="loading-products">
                  <div className="loading-spinner"></div>
                  <p>Loading products...</p>
                </div>
              ) : filteredProducts.length > 0 ? (
                <div className="products-grid" style={{ 
                  gridTemplateColumns: 'repeat(5, 1fr)',
                  marginLeft: '0',
                  paddingLeft: '0'
                }}>
                  {filteredProducts.map((product) => (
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
                      transform: 'translateY(20px)',
                      minWidth: '320px',
                      flex: '1'
                    }}>
                      {/* Product Image */}
                      <div style={{
                        width: '90%',
                        height: '300px',
                        overflow: 'hidden',
                        borderRadius: '6px',
                        marginBottom: '10px',
                        backgroundColor: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
                      }}>
                        <img 
                          src={getProductImage(product.product_name)} 
                          alt={product.product_name}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain',
                            transition: 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                            transformOrigin: 'center center'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.transform = 'scale(1.15)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.transform = 'scale(1)';
                          }}
                        />
                      </div>
                      
                      {/* Product Information */}
                      <div style={{ flex: 1, textAlign: 'left' }}>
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
                      <div style={{ marginTop: '10px' }}>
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
                  ))}
                </div>
              ) : (
                <div className="no-products">
                  <div className="no-products-icon">📦</div>
                  <h3>No products found</h3>
                  <p>Try adjusting your search or filter criteria</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Floating Cart Button */}
        <div className="floating-cart">
          <button onClick={onCartClick} className="cart-floating-btn">
            🛒 Cart ({cart.length})
          </button>
        </div>
      </main>

      {/* Login Modal */}
      <LoginModal 
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Footer */}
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
    </div>
  );
};

export default Products;
