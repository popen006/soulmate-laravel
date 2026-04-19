# Authentication System

This application implements a complete authentication system with login and signup functionality.

## Features

### Login Modal
- Accessible from any page via the "Login" button in the navigation
- Centered modal popup with smooth animations
- Username and password validation
- Password visibility toggle

### Signup Form
- Full name validation (letters only)
- Email validation
- Password confirmation matching
- Address selection with Camarines Norte municipalities and barangays
- Gender and birthdate selection
- Password visibility toggle for both password fields

### Authentication Flow
- JWT token-based authentication
- Persistent login state using localStorage
- Welcome message showing username when logged in
- Logout functionality that clears all session data

## Database Integration

The authentication system connects to the customers table in the database:

### Login Process
1. User enters username and password
2. Frontend sends request to `/api/auth/login`
3. Backend validates credentials against customers table
4. If valid, returns customer data and JWT token
5. Frontend stores token and user data in localStorage
6. Navigation updates to show welcome message and logout button

### Signup Process
1. User fills out signup form with all required fields
2. Frontend sends request to `/api/auth/signup`
3. Backend validates data and checks for existing users
4. Password is hashed using bcrypt before storing
5. New customer record is created in customers table
6. Success message is displayed and user is redirected to login

## Components

### AuthContext
- Global state management for authentication
- Handles login/logout state
- Persists user data across browser sessions

### LoginModal
- Reusable modal component
- Handles both login and signup forms
- Form validation and error handling
- Integration with AuthContext

### Navigation
- Displays login/logout buttons based on authentication state
- Shows welcome message with username when logged in
- Triggers login modal when login button is clicked

## API Endpoints

### POST /api/auth/login
Authenticates a user and returns customer data with JWT token.

**Request Body:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "customer": {
      "id": 1,
      "full_name": "John Doe",
      "username": "johndoe",
      "email": "john@example.com",
      "phone": "123-456-7890",
      "address": "Barangay, Municipality",
      "status": "active",
      "date_created": "2024-01-01T00:00:00.000Z",
      "last_login": "2024-01-01T00:00:00.000Z",
      "gender": "Male",
      "birthdate": "1990-01-01"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### POST /api/auth/signup
Creates a new customer account.

**Request Body:**
```json
{
  "full_name": "string",
  "username": "string", 
  "email": "string",
  "password": "string",
  "phone": "string",
  "address": "string",
  "gender": "string",
  "birthdate": "string"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Account created successfully"
}
```

## Usage

1. **Starting the Application:**
   ```bash
   cd soulmate-react
   npm run dev
   ```

2. **Accessing Login:**
   - Navigate to any page in the application
   - Click the "Login" button in the navigation bar
   - The login modal will appear centered on the screen

3. **Creating an Account:**
   - Click "Sign up here" in the login modal
   - Fill out all required fields
   - Passwords must match for confirmation
   - Select municipality and barangay from dropdowns
   - Click "Sign Up" to create account

4. **Logging In:**
   - Enter username and password
   - Click "Login" to authenticate
   - Welcome message will appear in navigation

5. **Logging Out:**
   - Click the "Logout" button in navigation
   - All session data is cleared from localStorage

## Security Features

- Passwords are hashed using bcrypt with salt rounds
- JWT tokens provide secure authentication
- Form validation prevents invalid data submission
- Email format validation
- Name validation (letters and spaces only)
- Password confirmation matching

## Local Storage

The application uses localStorage to persist authentication state:

- `token`: JWT authentication token
- `user`: Customer data (without password)
- `cart`: Shopping cart contents

Users remain logged in even after closing and reopening the browser.