import React from 'react';
import { Link } from 'react-router-dom';

const Navigation = () => {
  return (
    <nav style={{ 
      backgroundColor: '#333', 
      padding: '1rem', 
      marginBottom: '20px' 
    }}>
      <div style={{ 
        maxWidth: '1200px', 
        margin: '0 auto', 
        display: 'flex', 
        gap: '20px' 
      }}>
        <Link 
          to="/" 
          style={{ 
            color: 'white', 
            textDecoration: 'none',
            padding: '5px 10px',
            borderRadius: '4px'
          }}
        >
          Home
        </Link>
        <Link 
          to="/about" 
          style={{ 
            color: 'white', 
            textDecoration: 'none',
            padding: '5px 10px',
            borderRadius: '4px'
          }}
        >
          About
        </Link>
        <Link 
          to="/contact" 
          style={{ 
            color: 'white', 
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
            color: 'white', 
            textDecoration: 'none',
            padding: '5px 10px',
            borderRadius: '4px'
          }}
        >
          Database
        </Link>
      </div>
    </nav>
  );
};

export default Navigation;
