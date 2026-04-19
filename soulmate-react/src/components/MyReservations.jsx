import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoginModal from './LoginModal';
import databaseAPI from '../services/api';
import './MyReservations.css';

const MyReservations = () => {
  const { user, logout, isLoading } = useAuth();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [reservations, setReservations] = useState([]);
  const [filteredReservations, setFilteredReservations] = useState([]);
  const [loadingReservations, setLoadingReservations] = useState(false);
  const [error, setError] = useState(null);
  const [filterPaymentStatus, setFilterPaymentStatus] = useState('all');
  const location = useLocation();

  // Fetch user's reservations when component mounts or user changes
  useEffect(() => {
    if (user && user.id) {
      fetchReservations();
    }
  }, [user]);

  const fetchReservations = async () => {
    if (!user?.id) return;
    
    setLoadingReservations(true);
    setError(null);
    
    try {
      const response = await databaseAPI.getReservationsByCustomer(user.id);
      
      if (response.success) {
        const data = response.data.reservations || [];
        setReservations(data);
        applyFilters(data, filterPaymentStatus);
      } else {
        setError('Failed to load reservations');
        setReservations([]);
      }
    } catch (err) {
      console.error('Error fetching reservations:', err);
      setError('Failed to load reservations. Please try again.');
      setReservations([]);
    } finally {
      setLoadingReservations(false);
    }
  };

  const applyFilters = (data, paymentStatus) => {
    let filtered = [...data];
    
    // Filter by payment status
    if (paymentStatus !== 'all') {
      filtered = filtered.filter(r => 
        (r.payment_status || 'unpaid').toLowerCase() === paymentStatus.toLowerCase()
      );
    }
    
    setFilteredReservations(filtered);
  };

  const handlePaymentStatusChange = (status) => {
    setFilterPaymentStatus(status);
    applyFilters(reservations, status);
  };

  const clearFilters = () => {
    setFilterPaymentStatus('all');
    applyFilters(reservations, 'all');
  };

  const handleLoginClick = (e) => {
    if (e) e.preventDefault();
    setIsLoginModalOpen(true);
  };

  const handleLogout = () => {
    logout();
    setReservations([]);
  };

  const handleLoginSuccess = () => {
    setIsLoginModalOpen(false);
  };

  const isActiveLink = (path) => {
    return location.pathname === path;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return 'N/A';
    // If already in 12-hour format, return as is
    if (timeString.includes('AM') || timeString.includes('PM')) {
      return timeString;
    }
    // Convert from 24-hour to 12-hour format
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  const getStatusBadge = (status) => {
    const normalizedStatus = status?.toLowerCase();
    const statusStyles = {
      pending: { background: '#fff3cd', color: '#856404', border: '#ffc107' },
      confirmed: { background: '#d4edda', color: '#155724', border: '#28a745' },
      completed: { background: '#d1ecf1', color: '#0c5460', border: '#17a2b8' },
      cancelled: { background: '#f8d7da', color: '#721c24', border: '#dc3545' }
    };
    
    const style = statusStyles[normalizedStatus] || statusStyles.pending;
    
    return (
      <span className="status-badge" style={style}>
        {normalizedStatus?.charAt(0).toUpperCase() + normalizedStatus?.slice(1) || 'Pending'}
      </span>
    );
  };

  const getPaymentStatusBadge = (paymentStatus) => {
    const normalizedStatus = paymentStatus?.toLowerCase();
    const paymentStyles = {
      paid: { background: '#d4edda', color: '#155724', border: '#28a745' },
      unpaid: { background: '#f8d7da', color: '#721c24', border: '#dc3545' }
    };
    
    const style = paymentStyles[normalizedStatus] || paymentStyles.unpaid;
    
    return (
      <span className="payment-status-badge" style={style}>
        {normalizedStatus?.charAt(0).toUpperCase() + normalizedStatus?.slice(1) || 'Unpaid'}
      </span>
    );
  };

  const getProductImage = (productName) => {
    if (!productName) return '/images/products/nongbu-noodles.jpg';
    
    const lowerName = productName.toLowerCase();
    
    // Image mapping based on product name patterns (same as Products page)
    const imageMap = {
      'nongshim shin ramyun': '/images/products/shin-ramyun.jpg',
      'nongshim shin ramyun gourmet spicy': '/images/products/shin-gourmet.jpg',
      'nongshim soon veggie ramyun': '/images/products/soon-veggie.jpg',
      'nongshim tempura udon cup': '/images/products/tempura-udon.jpg',
      'samyang buldak original': '/images/products/samyang-original.jpg',
      'samyang buldak carbonara': '/images/products/samyang-carbonara.jpg',
      'samyang buldak rose': '/images/products/samyang-rose.jpg',
      'samyang buldak rosé': '/images/products/samyang-rose.jpg',
      'samyang buldak quattro cheese': '/images/products/samyang-cheese.jpg',
      'ottogi jin ramen spicy': '/images/products/ottogi-spicy.jpg',
      'ottogi jin ramen mild': '/images/products/ottogi-mild.jpg',
      'ottogi cheese ramen': '/images/products/ottogi-cheese.jpg',
      'ottogi spicy cheese ramen': '/images/products/ottogi-spicy-cheese.jpg',
      'ottogi jin jjambbong': '/images/products/ottogi-jjambbong.jpg',
      'lotte milkis original 250ml': '/images/products/milkis-original.jpg',
      'lotte milkis banana 250ml': '/images/products/milkis-banana.jpg',
      'lotte milkis melon 250ml': '/images/products/milkis-melon.jpg',
      'lotte milkis original 1.5l': '/images/products/milkis-large.jpg',
      'jinro peach': '/images/products/jinro-peach.jpg',
      'jinro fresh': '/images/products/jinro-fresh.jpg',
      'jinro grape': '/images/products/jinro-grape.jpg',
      'jinro strawberry': '/images/products/jinro-strawberry.jpg',
      'jinro green grape': '/images/products/jinro-green-grape.jpg',
      'jinro plum': '/images/products/jinro-plum.jpg',
      'jinro original': '/images/products/jinro-original.jpg',
      'ice talk pomegranate': '/images/products/ice-talk-pom.jpg',
      'ice talk green grape': '/images/products/ice-talk-grape.jpg',
      'ice talk peach': '/images/products/ice-talk-peach.jpg',
      'pororo strawberry': '/images/products/pororo-strawberry.jpg',
      'pororo apple': '/images/products/pororo-apple.jpg',
      'yopokki sweet spicy': '/images/products/yopokki-sweet-spicy.jpg',
      'yopokki cheese': '/images/products/yopokki-cheese.jpg',
      'kewpie japanese style mayonnaise 1kg': '/images/products/kewpie-mayo-1kg.jpg',
      'kewpie mayonnaise japanese style 130g': '/images/products/kewpie-mayo-130g.jpg',
      'kewpie japanese dressing roasted sesame 210ml': '/images/products/kewpie-sesame-210.jpg',
      'kewpie roasted sesame dressing 1l': '/images/products/kewpie-sesame-1l.jpg',
      'kewpie sushi seasoning 1.9l': '/images/products/kewpie-sushi.jpg',
      'kikkoman naturally brewed soy sauce 1l': '/images/products/kikkoman-soy.jpg',
      'kikkoman naturally brewed soy sauce 500ml': '/images/products/kikkoman-500.jpg',
      'kikkoman naturally brewed soy sauce 250ml': '/images/products/kikkoman-250.jpg',
      'beksul pork galbi sauce': '/images/products/beksul-galbi.jpg',
      'beksul pork galbi sauce 290g': '/images/products/beksul-galbi.jpg',
      'beksul korean bbq pork galbi sauce': '/images/products/beksul-bbq-galbi.jpg',
      'beksul korean bbq pork galbi sauce 290g': '/images/products/beksul-bbq-galbi.jpg',
      'beksul korean bulgogi sauce beef': '/images/products/beksul-bulgogi-beef.jpg',
      'beksul spicy bulgogi sauce pork': '/images/products/beksul-bulgogi-pork.jpg',
      'yonsei strawberry': '/images/products/yonsei-strawberry.jpg',
      'yonsei melon': '/images/products/yonsei-melon.jpg',
      'yonsei banana': '/images/products/yonsei-banana.jpg',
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
    
    return '/images/products/nongbu-noodles.jpg';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen">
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
              <button onClick={handleLoginClick} className="login-btn">Login</button>
            </div>
          </div>
        </header>

        <main>
          <div className="container">
            <div className="reservations-container">
              <div className="reservations-card">
                <div className="reservations-header">
                  <h2>My Reservations</h2>
                  <p>View and manage your reservation history</p>
                </div>
                
                <div className="empty-state">
                  <div className="empty-icon">🔒</div>
                  <h3>Please Log In</h3>
                  <p>You need to be logged in to view your reservations.</p>
                  <button onClick={handleLoginClick} className="login-btn" style={{ marginTop: '20px' }}>
                    Login
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>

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
                  <li>4X86+47P, Gov Panotes Ave, Daet, 4600 Camarines Norte</li>
                  <li>0963 696 9689</li>
                  <li><a href="mailto:aleabundo@gmail.com">aleabundo@gmail.com</a></li>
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

        <LoginModal 
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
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
            {user ? (
              <>
                <span className="user-welcome">Welcome, {user.full_name}!</span>
                <button onClick={handleLogout} className="logout-btn">Logout</button>
              </>
            ) : (
              <button onClick={handleLoginClick} className="login-btn">Login</button>
            )}
          </div>
        </div>
      </header>

      <main>
        <div className="container">
          <div className="reservations-container">
            <div className="reservations-card">
              <div className="reservations-header">
                <h2>My Reservations</h2>
                <p>View and manage your reservation history</p>
              </div>


              {/* Filters */}
              {!loadingReservations && !error && reservations.length > 0 && (
                <div className="filters-section">
                  <div className="filter-group">
                    <label className="filter-label">Filter by Payment:</label>
                    <select 
                      value={filterPaymentStatus}
                      onChange={(e) => handlePaymentStatusChange(e.target.value)}
                      className="filter-select"
                    >
                      <option value="all">All</option>
                      <option value="paid">Paid</option>
                      <option value="unpaid">Unpaid</option>
                    </select>
                  </div>
                  <button onClick={clearFilters} className="clear-filters-btn">
                    Clear
                  </button>
                </div>
              )}

              {loadingReservations && (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>Loading reservations...</p>
                </div>
              )}

              {error && !loadingReservations && (
                <div className="error-message-box">
                  <p>{error}</p>
                  <button onClick={fetchReservations} className="retry-btn">Retry</button>
                </div>
              )}

              {!loadingReservations && !error && reservations.length === 0 && (
                <div className="empty-state">
                  <div className="empty-icon">📋</div>
                  <h3>No Reservations Yet</h3>
                  <p>You haven't made any reservations yet.</p>
                  <Link to="/products" className="browse-products-btn">Browse Products</Link>
                </div>
              )}

              {!loadingReservations && !error && reservations.length > 0 && filteredReservations.length === 0 && (
                <div className="empty-state">
                  <div className="empty-icon">🔍</div>
                  <h3>No Reservations Found</h3>
                  <p>No reservations match your current filters.</p>
                  <button onClick={clearFilters} className="browse-products-btn" style={{ marginTop: '20px' }}>
                    Clear Filters
                  </button>
                </div>
              )}

              {!loadingReservations && !error && filteredReservations.length > 0 && (
                <div className="reservations-list">
                  <div className="reservations-table-wrapper">
                    <table className="reservations-table">
                      <thead>
                        <tr>
                          <th>Code</th>
                          <th>Pickup</th>
                          <th>Time</th>
                          <th>Items</th>
                          <th>Payment</th>
                          <th>Status</th>
                          <th>Amount</th>
                          <th>Created</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredReservations.map((reservation) => (
                          <tr key={reservation.id}>
                            <td className="code-cell">
                              <span className="reservation-code">#{reservation.reservation_code}</span>
                            </td>
                            <td className="date-cell">{formatDate(reservation.pickup_date)}</td>
                            <td className="time-cell">{formatTime(reservation.pickup_time)}</td>
                            <td>
                              <div className="items-cell">
                                {reservation.details && reservation.details.length > 0 ? (
                                  <div className="items-details">
                                    {reservation.details.map((detail, idx) => (
                                      <div key={idx} className="item-detail">
                                        <img 
                                          src={getProductImage(detail.product_name)} 
                                          alt={detail.product_name || 'Product'}
                                          className="item-product-image"
                                          onError={(e) => { e.target.src = '/images/products/placeholder.jpg'; }}
                                        />
                                        <span className="item-name">
                                          {detail.product_name || `Product ${detail.product_id}`}
                                          <span className="item-quantity"> x{detail.quantity}</span>
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <span className="no-items">No items</span>
                                )}
                              </div>
                            </td>
                            <td>{getPaymentStatusBadge(reservation.payment_status)}</td>
                            <td>{getStatusBadge(reservation.status)}</td>
                            <td>
                              <span className="total-amount">₱{parseFloat(reservation.total_amount || 0).toFixed(2)}</span>
                            </td>
                            <td className="date-cell">{formatDate(reservation.created_at)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="reservations-cards">
                    {filteredReservations.map((reservation) => (
                      <div key={reservation.id} className="reservation-card-item">
                        <div className="card-header">
                          <span className="reservation-code">#{reservation.reservation_code}</span>
                          <div className="card-badges">
                            {getPaymentStatusBadge(reservation.payment_status)}
                            {getStatusBadge(reservation.status)}
                          </div>
                        </div>
                        <div className="card-body">
                          <div className="card-row">
                            <span className="card-label">Pickup:</span>
                            <span className="card-value">{formatDate(reservation.pickup_date)} {formatTime(reservation.pickup_time)}</span>
                          </div>
                          <div className="card-row">
                            <span className="card-label">Items:</span>
                            <div className="card-value items-list">
                              {reservation.details && reservation.details.length > 0 ? (
                                reservation.details.map((detail, idx) => (
                                  <div key={idx} className="mobile-item-detail">
                                    <img 
                                      src={getProductImage(detail.product_name)} 
                                      alt={detail.product_name || 'Product'}
                                      className="mobile-item-image"
                                      onError={(e) => { e.target.src = '/images/products/placeholder.jpg'; }}
                                    />
                                    <span className="mobile-item-info">
                                      {detail.product_name || `Product ${detail.product_id}`}
                                      <span className="mobile-item-qty"> x{detail.quantity}</span>
                                    </span>
                                  </div>
                                ))
                              ) : (
                                <span>No items</span>
                              )}
                            </div>
                          </div>
                          <div className="card-row">
                            <span className="card-label">Amount:</span>
                            <span className="card-value total">₱{parseFloat(reservation.total_amount || 0).toFixed(2)}</span>
                          </div>
                          <div className="card-row">
                            <span className="card-label">Created:</span>
                            <span className="card-value">{formatDate(reservation.created_at)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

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
                <li>4X86+47P, Gov Panotes Ave, Daet, 4600 Camarines Norte</li>
                <li>0963 696 9689</li>
                <li><a href="mailto:aleabundo@gmail.com">aleabundo@gmail.com</a></li>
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

export default MyReservations;