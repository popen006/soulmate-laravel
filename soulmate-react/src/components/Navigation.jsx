import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoginModal from './LoginModal';

const Navigation = ({ cartCount = 0, onCartClick }) => {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();

  const handleLoginSuccess = (userData) => {
    // The login is handled by the AuthContext
    setIsLoginModalOpen(false);
  };

  const handleLogout = () => {
    logout();
  };

  const isActiveLink = (path) => {
    return location.pathname === path;
  };

  return (
    <>
      <nav style={{ 
        backgroundColor: 'oldlace', 
        padding: '1rem', 
        marginBottom: '20px' 
      }}>
        <div style={{ 
          maxWidth: '1200px', 
          margin: '0 auto', 
          display: 'flex', 
          gap: '20px',
          alignItems: 'center'
        }}>
          <Link 
            to="/" 
            style={{ 
              color: isActiveLink('/') ? 'saddlebrown' : 'white', 
              textDecoration: 'none',
              padding: '5px 10px',
              borderRadius: '4px',
              fontWeight: 'bold'
            }}
          >
            Home
          </Link>
          <Link 
            to="/contact" 
            style={{ 
              color: isActiveLink('/contact') ? 'saddlebrown' : 'white', 
              textDecoration: 'none',
              padding: '5px 10px',
              borderRadius: '4px'
            }}
          >
            Contact
          </Link>
          <Link 
            to="/database" 
            style={{ 
              color: isActiveLink('/database') ? 'saddlebrown' : 'white', 
              textDecoration: 'none',
              padding: '5px 10px',
              borderRadius: '4px'
            }}
          >
            Database
          </Link>
          
          {/* User Actions */}
          <div style={{ 
            marginLeft: 'auto', 
            display: 'flex', 
            gap: '10px',
            alignItems: 'center'
          }}>
            {user ? (
              <>
                <span style={{ 
                  color: 'saddlebrown', 
                  marginRight: '10px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  Welcome, {user.username}!
                </span>
                <button 
                  onClick={handleLogout}
                  style={{ 
                    color: 'white', 
                    backgroundColor: 'saddlebrown',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#8b4513'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = 'saddlebrown'}
                >
                  Logout
                </button>
              </>
            ) : (
              <button 
                onClick={() => setIsLoginModalOpen(true)}
                style={{ 
                  color: 'white', 
                  backgroundColor: 'saddlebrown',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#8b4513'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'saddlebrown'}
              >
                Login
              </button>
            )}
          </div>
          
          {/* Cart Button */}
          <button 
            onClick={onCartClick}
            style={{ 
              color: 'white', 
              backgroundColor: 'saddlebrown',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '4px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontWeight: '700',
              transition: 'background-color 0.2s',
              fontSize: '14px'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#5c3d1e'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'saddlebrown'}
          >
            <span style={{ color: '#dc3545', fontSize: '18px' }}>🛒</span>
            Shopping Cart ({cartCount})
          </button>
        </div>
      </nav>

      {/* Login Modal */}
      <LoginModal 
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </>
  );
};

export default Navigation;
