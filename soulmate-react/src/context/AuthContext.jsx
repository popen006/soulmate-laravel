import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check if user is logged in on app start
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = (userData, token) => {
    console.log('🎯 AuthContext login - userData:', userData);
    console.log('🎯 AuthContext login - username:', userData.username);
    console.log('🎯 AuthContext login - customer_id:', userData.id);
    
    // Ensure the user object has the correct structure for reservations
    const userWithCustomerId = {
      ...userData,
      customer_id: userData.id // Map the id to customer_id for consistency
    };
    
    setUser(userWithCustomerId);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userWithCustomerId));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const value = {
    user,
    isLoading,
    login,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;