import React, { useState } from 'react';
import { databaseAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './LoginModal.css';

// Camarines Norte municipalities and their actual barangays
const CAMARINES_NORTE_MUNICIPALITIES = [
  'Basud',
  'Capalonga',
  'Daet',
  'Jose Panganiban',
  'Labo',
  'Mercedes',
  'Paracale',
  'San Lorenzo Ruiz',
  'San Vicente',
  'Santa Elena',
  'Talisay',
  'Vinzons'
];

const BARANGAYS_BY_MUNICIPALITY = {
  'Basud': ['Angas', 'Bactas', 'Binatagan', 'Caayunan', 'Guinatungan', 'Hinampacan', 'Langa', 'Laniton', 'Lidong', 'Mampili', 'Mandazo', 'Mangcamagong', 'Manmuntay', 'Mantugawe', 'Matnog', 'Mocong', 'Oliva', 'Pagsangahan', 'Pinagwarasan', 'Plaridel', 'Poblacion 1', 'Poblacion 2', 'San Felipe', 'San Jose', 'San Pascual', 'Taisan', 'Tuaca', 'San Antonio', 'Silanganan'],
  'Capalonga': ['Alayao', 'Binawangan', 'Calabaca', 'Camagsaan', 'Catabaguangan', 'Catioan', 'Del Pilar', 'Itok', 'Lucbanan', 'Mabini', 'Mactang', 'Mataque', 'Old Camp', 'Poblacion', 'San Antonio', 'San Isidro', 'San Roque', 'Tanauan', 'Ubang', 'Villa Aurora', 'Villa Belen', 'Villa Dolores'],
  'Daet': ['Alawihao', 'Awitan', 'Bagasbas', 'Bibirao', 'Borabod', 'Calasgasan', 'Camambugan', 'Cobangbang', 'Dogongan', 'Gahonon', 'Gubat', 'Lag-on', 'Magang', 'Mambalite', 'Mancruz', 'Pamorangon', 'Barangay I', 'Barangay II', 'Barangay III', 'Barangay IV', 'Barangay V', 'Barangay VI', 'San Isidro', 'San Vicente', 'Mantagbac', 'Pandan'],
  'Jose Panganiban': ['Bagong Bayan', 'Calero', 'Dahican', 'Dayhagan', 'Larap', 'Luklukan Norte', 'Luklukan Sur', 'Motherlode', 'North Poblacion', 'Osmeña', 'Pag-Asa', 'Parang', 'Plaridel', 'Salvacion', 'San Isidro', 'San Jose', 'San Martin', 'San Pedro', 'San Rafael', 'Santa Cruz', 'Santa Elena', 'Santa Milagrosa', 'Santa Rosa Norte', 'Santa Rosa Sur', 'South Poblacion', 'Tamisan', 'Tumbaga'],
  'Labo': ['Anahaw', 'Anameam', 'Awitan', 'Baay', 'Bagacay', 'Bagong Silang I', 'Bagong Silang II', 'Bagong Silang III', 'Bayan-bayan', 'Benit', 'Bulhao', 'Cabusay', 'Calabasa', 'Daguit', 'Fundado', 'Guisican', 'Kalamunding', 'Lugui', 'Mahawan-hawan', 'Malasugui', 'Matanlang', 'Napaod', 'Pag-asa', 'Pangpang', 'Pinya', 'San Antonio', 'San Francisco', 'Santa Cruz', 'Submakin', 'Talobatib', 'Tigbinan', 'Tulay na Lupa', 'White Plains', 'Exciban', 'Macogon'],
  'Mercedes': ['Apuao', 'Barangay I', 'Barangay II', 'Barangay III', 'Caringo', 'Catandunganon', 'Cayucyucan', 'Colasi', 'Del Rosario', 'Gaboc', 'Hamoraon', 'Hinipaan', 'Lalawigan', 'Lanot', 'Mambungalon', 'Pambuhan', 'Quinapaguian', 'San Roque', 'Tarum', 'Masalongsalong', 'Catungawan'],
  'Paracale': ['Bagumbayan', 'Batobalani', 'Calaburnay', 'Casalugan', 'Dagang', 'Dancalan', 'Gumaus', 'Labnig', 'Macolabo Island', 'Malacbang', 'Mataque', 'Palanas', 'Pinagbirayan Malaki', 'Pinagbirayan Munti', 'Poblacion Norte', 'Poblacion Sur', 'Tabas', 'Tawig', 'Tugos'],
  'San Lorenzo Ruiz': ['Daculang Bolo', 'Dagotdotan', 'Langga', 'Laniton', 'Maisog', 'Mampurog', 'Matacong', 'Salvacion', 'San Antonio', 'San Isidro', 'San Ramon', 'San Vicente'],
  'San Vicente': ['Asdum', 'Calabagas', 'Cabanbanan', 'Fabrica', 'Iraya Sur', 'Iraya Norte', 'Man-Ogob', 'Poblacion', 'San Jose'],
  'Santa Elena': ['Basiad', 'Bulala', 'Don Tomas', 'Guitol', 'Kabuluan', 'Kagtalaba', 'Maulawin', 'Patag Ibaba', 'Patag Ilaya', 'Plaridel', 'Polungguitguit', 'Rizal', 'Salvacion', 'San Lorenzo', 'San Pedro', 'San Vicente', 'Tabugon', 'Villa San Isidro', 'Villa San Antonio'],
  'Talisay': ['Binanuaan', 'Caawigan', 'Cahabaan', 'Calintaan', 'Del Carmen', 'Gahonon', 'Itomang', 'San Isidro', 'San Jose', 'San Nicolas', 'Santa Cruz', 'Santo Niño', 'San Roque', 'San Vicente', 'Poblacion'],
  'Vinzons': ['Aguit-It', 'Banocboc', 'Calangcawan Norte', 'Calangcawan Sur', 'Cagbalogo', 'Guinacutan', 'Mangcawayan', 'Matango', 'Napilihan', 'Pinagtigasan', 'Sabang', 'Sula', 'Sto. Domingo', 'Manlucugan', 'Barangay I', 'Barangay II', 'Barangay III', 'Barangay IV', 'Singi']
};

const LoginModal = ({ isOpen, onClose, onLoginSuccess }) => {
  const { login } = useAuth();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    email: '',
    phone: '',
    full_name: '',
    municipality: '',
    barangay: '',
    gender: '',
    birthdate: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [touchedFields, setTouchedFields] = useState({});

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Mark field as touched immediately when user types
    setTouchedFields(prev => ({
      ...prev,
      [name]: true
    }));
    
    // Validate immediately as user types
    let error = '';
    switch (name) {
      case 'username':
        error = validateUsername(value);
        break;
      case 'full_name':
        error = validateFullName(value);
        break;
      case 'email':
        error = validateEmail(value);
        break;
      case 'password':
        error = validatePassword(value);
        // Also re-validate confirm password if it exists
        if (formData.confirmPassword) {
          const confirmError = validateConfirmPassword(formData.confirmPassword, value);
          setValidationErrors(prev => ({
            ...prev,
            confirmPassword: confirmError
          }));
        }
        break;
      case 'confirmPassword':
        error = validateConfirmPassword(value, formData.password);
        break;
      case 'phone':
        error = validatePhone(value);
        break;
      default:
        break;
    }
    
    // Update validation error for this field
    setValidationErrors(prev => ({
      ...prev,
      [name]: error
    }));
  };

  // Validation functions
  const validateUsername = (username) => {
    if (!username) return '';
    if (!/^[a-zA-Z]+$/.test(username)) {
      return 'Only letters forge a true username, hero!';
    }
    if (username.length < 3 || username.length > 20) {
      return 'Username must be between 3 and 20 characters';
    }
    return '';
  };

  const validateFullName = (fullName) => {
    if (!fullName) return '';
    const trimmed = fullName.trim();
    if (trimmed.length < 2 || trimmed.length > 50) {
      return 'Full name must be between 2 and 50 characters';
    }
    if (!/^[a-zA-Z0-9\s\-]+$/.test(trimmed)) {
      return 'Letters, numbers, spaces tell your full tale';
    }
    return '';
  };

  const validateEmail = (email) => {
    if (!email) return '';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return 'A proper email portal opens the gates';
    }
    if (email.length < 5) {
      return 'Email must be at least 5 characters';
    }
    return '';
  };

  const validatePassword = (password) => {
    if (!password) return '';
    if (password.length < 8) {
      return 'Password must be at least 8 characters';
    }
    if (!/(?=[A-Z])/.test(password)) {
      return 'Strengthen with upper, lower, number, symbol!';
    }
    if (!/(?=[a-z])/.test(password)) {
      return 'Strengthen with upper, lower, number, symbol!';
    }
    if (!/(?=[0-9])/.test(password)) {
      return 'Strengthen with upper, lower, number, symbol!';
    }
    if (!/(?=[^a-zA-Z0-9])/.test(password)) {
      return 'Strengthen with upper, lower, number, symbol!';
    }
    return '';
  };

  const validateConfirmPassword = (confirmPassword, password) => {
    if (!confirmPassword) return '';
    if (confirmPassword !== password) {
      return 'Passwords do not match';
    }
    return '';
  };

  const validatePhone = (phone) => {
    if (!phone) return '';
    // PH format: +63 + 10 digits (total 13 chars) OR 09 + 9 digits (total 11 chars)
    // +639171234567 or 09171234567
    const phFormat1 = /^\+639\d{9}$/;  // +63 followed by 10 digits starting with 9
    const phFormat2 = /^09\d{9}$/;     // 09 followed by 9 digits
    
    if (!phFormat1.test(phone) && !phFormat2.test(phone)) {
      return 'PH numbers only: +63xxxxxxxxxx or 09xxxxxxxxx';
    }
    return '';
  };

  const validateForm = () => {
    if (!isLoginMode) {
      const errors = {};
      
      // Username validation - letters only, 3-20 chars
      const usernameError = validateUsername(formData.username);
      if (usernameError) {
        errors.username = usernameError;
      }
      
      // Full Name validation
      const fullNameError = validateFullName(formData.full_name);
      if (fullNameError) {
        errors.full_name = fullNameError;
      }
      
      // Email validation
      const emailError = validateEmail(formData.email);
      if (emailError) {
        errors.email = emailError;
      }
      
      // Password validation
      const passwordError = validatePassword(formData.password);
      if (passwordError) {
        errors.password = passwordError;
      }
      
      // Confirm password validation
      const confirmPasswordError = validateConfirmPassword(formData.confirmPassword, formData.password);
      if (confirmPasswordError) {
        errors.confirmPassword = confirmPasswordError;
      }
      
      // Phone validation
      const phoneError = validatePhone(formData.phone);
      if (phoneError) {
        errors.phone = phoneError;
      }
      
      // Address validation
      if (!formData.municipality || !formData.barangay) {
        errors.municipality = 'Please select both municipality and barangay';
      }
      
      // Gender validation
      if (!formData.gender) {
        errors.gender = 'Please select a gender';
      }
      
      // Birthdate validation
      if (!formData.birthdate) {
        errors.birthdate = 'Please select a birth date';
      }
      
      if (Object.keys(errors).length > 0) {
        setValidationErrors(errors);
        // Set the first error as the main error message
        setError(Object.values(errors)[0]);
        return false;
      }
    } else {
      // Login mode validation
      if (!formData.username || !formData.password) {
        setError('Username and password are required');
        return false;
      }
    }
    
    setError('');
    setValidationErrors({});
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      if (isLoginMode) {
        // Login
        const result = await databaseAPI.login({
          username: formData.username,
          password: formData.password
        });

        if (result.success) {
          // Extract customer data and token from the response
          const customer = result.data;
          const token = result.token;
          
          console.log('🎯 Login successful - Customer data:', customer);
          console.log('🎯 Login successful - Token:', token);
          console.log('🎯 Customer username:', customer.username);
          
          // Basic validation - check if we have essential user data
          if (!customer || (!customer.username && !customer.email)) {
            console.error('❌ Missing essential user data');
            setError('Login failed: Invalid user data');
            return;
          }
          
          login(customer, token);
          onLoginSuccess(customer);
          onClose();
        } else {
          setError(result.error || 'Login failed');
        }
      } else {
        // Signup
        const result = await databaseAPI.signup({
          full_name: formData.full_name,
          username: formData.username,
          password: formData.password,
          email: formData.email,
          phone: formData.phone,
          address: `${formData.barangay}, ${formData.municipality}`,
          gender: formData.gender,
          birthdate: formData.birthdate
        });

        if (result.success) {
          alert('Account created successfully! You can now login.');
          setIsLoginMode(true);
          setFormData({
            username: '',
            password: '',
            confirmPassword: '',
            email: '',
            phone: '',
            full_name: '',
            municipality: '',
            barangay: '',
            gender: '',
            birthdate: ''
          });
        } else {
          setError(result.error || 'Signup failed');
        }
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="login-modal-overlay">
      <div className="login-modal">
        <div className="modal-header">
          <h2>{isLoginMode ? 'Welcome Back' : 'Create Account'}</h2>
          <button className="close-btn" onClick={onClose}>
            ✕
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="login-form">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
          
          <div className={`form-group ${validationErrors.username && touchedFields.username ? 'has-error' : ''}`}>
            <label htmlFor="username">Username:</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              required
              disabled={isLoading}
              placeholder="Enter your username"
              aria-invalid={validationErrors.username && touchedFields.username ? 'true' : 'false'}
              aria-describedby={validationErrors.username && touchedFields.username ? 'username-error' : undefined}
            />
            {validationErrors.username && touchedFields.username && (
              <span id="username-error" className="field-error" role="alert">
                {validationErrors.username}
              </span>
            )}
          </div>

          <div className={`form-group ${validationErrors.password && touchedFields.password ? 'has-error' : ''}`}>
            <label htmlFor="password">Password:</label>
            <div className="password-input-container">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                required
                disabled={isLoading}
                placeholder="Enter your password"
                aria-invalid={validationErrors.password && touchedFields.password ? 'true' : 'false'}
                aria-describedby={validationErrors.password && touchedFields.password ? 'password-error' : undefined}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            {validationErrors.password && touchedFields.password && (
              <span id="password-error" className="field-error" role="alert">
                {validationErrors.password}
              </span>
            )}
          </div>

          {!isLoginMode && (
            <>
              <div className={`form-group ${validationErrors.full_name && touchedFields.full_name ? 'has-error' : ''}`}>
                <label htmlFor="full_name">Full Name:</label>
                <input
                  type="text"
                  id="full_name"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleInputChange}
                  required
                  disabled={isLoading}
                  placeholder="Enter your full name"
                  aria-invalid={validationErrors.full_name && touchedFields.full_name ? 'true' : 'false'}
                  aria-describedby={validationErrors.full_name && touchedFields.full_name ? 'full_name-error' : undefined}
                />
                {validationErrors.full_name && touchedFields.full_name && (
                  <span id="full_name-error" className="field-error" role="alert">
                    {validationErrors.full_name}
                  </span>
                )}
              </div>

              <div className={`form-group ${validationErrors.email && touchedFields.email ? 'has-error' : ''}`}>
                <label htmlFor="email">Email:</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  disabled={isLoading}
                  placeholder="Enter your email address"
                  aria-invalid={validationErrors.email && touchedFields.email ? 'true' : 'false'}
                  aria-describedby={validationErrors.email && touchedFields.email ? 'email-error' : undefined}
                />
                {validationErrors.email && touchedFields.email && (
                  <span id="email-error" className="field-error" role="alert">
                    {validationErrors.email}
                  </span>
                )}
              </div>

              <div className={`form-group ${validationErrors.phone && touchedFields.phone ? 'has-error' : ''}`}>
                <label htmlFor="phone">Phone:</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  disabled={isLoading}
                  placeholder="Enter your phone number (+63 or 09 format)"
                  aria-invalid={validationErrors.phone && touchedFields.phone ? 'true' : 'false'}
                  aria-describedby={validationErrors.phone && touchedFields.phone ? 'phone-error' : undefined}
                />
                {validationErrors.phone && touchedFields.phone && (
                  <span id="phone-error" className="field-error" role="alert">
                    {validationErrors.phone}
                  </span>
                )}
              </div>

              <div className={`form-group ${validationErrors.municipality ? 'has-error' : ''}`}>
                <label htmlFor="municipality">Municipality:</label>
                <select
                  id="municipality"
                  name="municipality"
                  value={formData.municipality}
                  onChange={handleInputChange}
                  disabled={isLoading}
                  aria-invalid={validationErrors.municipality ? 'true' : 'false'}
                >
                  <option value="">Select municipality</option>
                  {CAMARINES_NORTE_MUNICIPALITIES.map(municipality => (
                    <option key={municipality} value={municipality}>{municipality}</option>
                  ))}
                </select>
                {validationErrors.municipality && (
                  <span className="field-error" role="alert">
                    {validationErrors.municipality}
                  </span>
                )}
              </div>

              <div className={`form-group ${validationErrors.barangay ? 'has-error' : ''}`}>
                <label htmlFor="barangay">Barangay:</label>
                <select
                  id="barangay"
                  name="barangay"
                  value={formData.barangay}
                  onChange={handleInputChange}
                  disabled={isLoading || !formData.municipality}
                  aria-invalid={validationErrors.barangay ? 'true' : 'false'}
                >
                  <option value="">Select barangay</option>
                  {formData.municipality && BARANGAYS_BY_MUNICIPALITY[formData.municipality]?.map(barangay => (
                    <option key={barangay} value={barangay}>{barangay}</option>
                  ))}
                </select>
                {validationErrors.barangay && (
                  <span className="field-error" role="alert">
                    {validationErrors.barangay}
                  </span>
                )}
              </div>

              <div className={`form-group ${validationErrors.gender ? 'has-error' : ''}`}>
                <label htmlFor="gender">Gender:</label>
                <select
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  disabled={isLoading}
                  className="gender-select"
                  aria-invalid={validationErrors.gender ? 'true' : 'false'}
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
                {validationErrors.gender && (
                  <span className="field-error" role="alert">
                    {validationErrors.gender}
                  </span>
                )}
              </div>

              <div className={`form-group ${validationErrors.confirmPassword && touchedFields.confirmPassword ? 'has-error' : ''}`}>
                <label htmlFor="confirmPassword">Confirm Password:</label>
                <div className="password-input-container">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    required={!isLoginMode}
                    disabled={isLoading}
                    placeholder="Confirm your password"
                    aria-invalid={validationErrors.confirmPassword && touchedFields.confirmPassword ? 'true' : 'false'}
                    aria-describedby={validationErrors.confirmPassword && touchedFields.confirmPassword ? 'confirmPassword-error' : undefined}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    disabled={isLoading}
                  >
                    {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
                {validationErrors.confirmPassword && touchedFields.confirmPassword && (
                  <span id="confirmPassword-error" className="field-error" role="alert">
                    {validationErrors.confirmPassword}
                  </span>
                )}
              </div>

              <div className={`form-group ${validationErrors.birthdate ? 'has-error' : ''}`}>
                <label htmlFor="birthdate">Birth Date:</label>
                <input
                  type="date"
                  id="birthdate"
                  name="birthdate"
                  value={formData.birthdate}
                  onChange={handleInputChange}
                  disabled={isLoading}
                  max={new Date().toISOString().split('T')[0]}
                  style={{ cursor: 'pointer' }}
                  aria-invalid={validationErrors.birthdate ? 'true' : 'false'}
                />
                {validationErrors.birthdate && (
                  <span className="field-error" role="alert">
                    {validationErrors.birthdate}
                  </span>
                )}
              </div>
            </>
          )}

          <div className="form-actions">
            <button 
              type="submit" 
              className="submit-btn"
              disabled={isLoading}
            >
              {isLoading ? (isLoginMode ? 'Logging in...' : 'Creating account...') : (isLoginMode ? 'Login' : 'Sign Up')}
            </button>
          </div>

          <div className="toggle-mode">
            {isLoginMode ? (
              <p>
                Don't have an account?{' '}
                <button 
                  type="button" 
                  className="toggle-btn"
                  onClick={() => setIsLoginMode(false)}
                  disabled={isLoading}
                >
                  Sign up here
                </button>
              </p>
            ) : (
              <p>
                Already have an account?{' '}
                <button 
                  type="button" 
                  className="toggle-btn"
                  onClick={() => setIsLoginMode(true)}
                  disabled={isLoading}
                >
                  Login here
                </button>
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginModal;
