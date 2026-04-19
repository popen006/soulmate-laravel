import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoginModal from './LoginModal';
import Reservation from './Reservation';
import './Reservation.css';

const ReservationPage = () => {
  const { user, logout, isLoading } = useAuth();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [currentReservation, setCurrentReservation] = useState(null);
  const location = useLocation();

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

  const handleReservationSubmit = (reservationData) => {
    setCurrentReservation(reservationData);
  };

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <div className="loading-state" style={{ textAlign: 'center' }}>
          <div className="loading-spinner" style={{ 
            border: '4px solid #f3f3f3', 
            borderTop: '4px solid saddlebrown', 
            borderRadius: '50%', 
            width: '50px', 
            height: '50px', 
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px'
          }}></div>
          <p style={{ color: 'saddlebrown', fontSize: '1.1rem' }}>Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen">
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
              <button onClick={handleLoginClick} className="login-btn">
                Login
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main>
          <div className="container">
            <div className="reservation-container">
              <div className="reservation-card">
                <div className="reservation-header">
                  <h2>Reservation Details</h2>
                  <p>Schedule your pickup for your selected items</p>
                </div>
                
                <div className="empty-state" style={{ padding: '40px', textAlign: 'center' }}>
                  <div className="empty-icon">🔒</div>
                  <h3>Please Log In</h3>
                  <p>You need to be logged in to make a reservation.</p>
                  <p>Please log in to schedule your pickup and reserve your items.</p>
                  <button onClick={handleLoginClick} className="login-btn" style={{ marginTop: '20px' }}>
                    Login
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="footer">
          <div className="container">
            <div className="footer-content">
              <div>
                <h3 className="footer-logo" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <img src="/images/logo.png" alt="Soulmate Korean Food Mart Logo" style={{ width: '40px', height: '40px', flexShrink: '0' }} />
                  <span style={{ display: 'inline-block', verticalAlign: 'middle', fontSize: '1.2rem' }}>Soulmate Korean Food Mart</span>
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
                <h4 className="footer-title">Pickup Hours</h4>
                <ul className="footer-links">
                  <li>Monday - Sunday: 9:30AM - 7:30PM</li>
                </ul>
              </div>
            </div>
            
            <div className="footer-bottom">
              © 2026 Soulmate Korean Food Mart
            </div>
          </div>
        </footer>

        {/* Login Modal */}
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

      {/* Main Content */}
      <main>
        <div className="container">
          <Reservation onReservationSubmit={handleReservationSubmit} />
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div>
              <h3 className="footer-logo" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img src="/images/logo.png" alt="Soulmate Korean Food Mart Logo" style={{ width: '40px', height: '40px', flexShrink: '0' }} />
                <span style={{ display: 'inline-block', verticalAlign: 'middle', fontSize: '1.2rem' }}>Soulmate Korean Food Mart</span>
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
              <h4 className="footer-title">Pickup Hours</h4>
              <ul className="footer-links">
                <li>Monday - Sunday: 9:30AM - 7:30PM</li>
              </ul>
            </div>
          </div>
          
          <div className="footer-bottom">
            © 2026 Soulmate Korean Food Mart
          </div>
        </div>
      </footer>

      {/* Login Modal */}
      <LoginModal 
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
};

export default ReservationPage;