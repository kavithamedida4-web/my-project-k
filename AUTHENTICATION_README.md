# Box Bite - Secure Authentication System

A production-ready, full-stack authentication system for a food subscription website with separate login and registration for customers and food providers.

## 🎯 Features

### Frontend
- ✅ Responsive design with mobile-first approach
- ✅ Vibrant food-themed UI with bright colors and gradients
- ✅ Smooth animations and transitions
- ✅ Real-time form validation
- ✅ Clear error and success messages
- ✅ Password visibility toggle
- ✅ Role-based authentication (Customer vs Food Provider)
- ✅ Secure password handling

### Backend
- ✅ Node.js/Express REST API
- ✅ JWT token-based authentication
- ✅ BCrypt password hashing
- ✅ SQLite3 database
- ✅ Role-based access control (RBAC)
- ✅ Rate limiting on login attempts
- ✅ Input validation and sanitization
- ✅ Security headers with Helmet
- ✅ CORS support
- ✅ Password reset functionality
- ✅ Session tracking

## 📁 Project Structure

```
my project k/
├── frontend/
│   ├── login.html                      # Login page
│   ├── customer-register.html          # Customer registration
│   ├── provider-register.html          # Provider registration
│   ├── css/
│   │   └── auth.css                    # Authentication styling
│   └── js/
│       ├── form-validation.js          # Client-side validation
│       └── auth.js                     # Coming: API handlers
├── backend/
│   ├── server.js                       # Express server
│   ├── package.json                    # Dependencies
│   ├── .env                            # Environment configuration
│   ├── config/
│   │   └── database.js                 # SQLite initialization
│   ├── controllers/
│   │   └── authController.js           # Authentication logic
│   ├── middleware/
│   │   ├── auth.js                     # JWT verification & RBAC
│   │   └── validation.js               # Input validation
│   ├── routes/
│   │   └── auth.js                     # API routes
│   └── data/
│       └── boxbite.db                  # SQLite database
└── README.md                           # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js 14+ and npm
- Git (optional)

### Installation

1. **Clone or download the project**
```bash
cd "my project k"
```

2. **Install backend dependencies**
```bash
cd backend
npm install
```

3. **Configure environment**
The `.env` file is already configured with defaults. For production, update:
```env
JWT_SECRET=your_strong_random_secret_key_here
NODE_ENV=production
PORT=5000
```

### Running the Server

**Development mode** (with auto-reload):
```bash
cd backend
npm run dev
```

**Production mode**:
```bash
cd backend
npm start
```

The server will start at: `http://localhost:5000`

### Accessing the Application

- **Login**: http://localhost:5000/login
- **Customer Register**: http://localhost:5000/customer-register
- **Provider Register**: http://localhost:5000/provider-register

## 📝 API Endpoints

### Authentication Endpoints

#### 1. Register Customer
**POST** `/api/auth/register`

Request:
```json
{
  "fullname": "John Doe",
  "email": "john@example.com",
  "phone": "+1 555 123 4567",
  "address": "123 Main St, NY 10001",
  "preferences": ["vegetarian", "gluten-free"],
  "password": "SecurePass123!",
  "role": "customer"
}
```

Response:
```json
{
  "success": true,
  "message": "Customer account created successfully!",
  "userId": "uuid-here"
}
```

#### 2. Register Provider
**POST** `/api/auth/register`

Request:
```json
{
  "businessName": "Amazing Food Kitchen",
  "businessEmail": "kitchen@example.com",
  "businessPhone": "+1 555 987 6543",
  "registrationNumber": "REG123456",
  "kitchenLocation": "456 Food St, NY 10002",
  "specialties": ["Indian", "Vegan"],
  "hygieneCert": true,
  "availability": "Mon-Fri 9AM-9PM, Weekends 10AM-10PM",
  "ownerName": "Jane Smith",
  "ownerPhone": "+1 555 111 2222",
  "password": "SecurePass123!",
  "role": "provider"
}
```

Response:
```json
{
  "success": true,
  "message": "Provider account created successfully!",
  "providerId": "uuid-here"
}
```

#### 3. Login
**POST** `/api/auth/login`

Request:
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!",
  "role": "customer",
  "rememberMe": true
}
```

Response:
```json
{
  "success": true,
  "message": "Login successful!",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "userId": "uuid-here",
  "role": "customer",
  "user": {
    "id": "uuid-here",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### 4. Get Profile (Protected)
**GET** `/api/auth/profile`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
{
  "success": true,
  "user": {
    "id": "uuid-here",
    "fullname": "John Doe",
    "email": "john@example.com",
    "phone": "+1 555 123 4567",
    "preferences": ["vegetarian"],
    "created_at": "2024-03-03T10:00:00Z",
    "last_login": "2024-03-03T15:30:00Z"
  }
}
```

#### 5. Logout (Protected)
**POST** `/api/auth/logout`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

#### 6. Forgot Password
**POST** `/api/auth/forgot-password`

Request:
```json
{
  "email": "john@example.com",
  "role": "customer"
}
```

Response:
```json
{
  "success": true,
  "message": "If email exists, password reset instructions have been sent."
}
```

## 🔐 Password Requirements

Passwords must contain:
- ✅ Minimum 8 characters
- ✅ At least one uppercase letter (A-Z)
- ✅ At least one lowercase letter (a-z)
- ✅ At least one number (0-9)
- ✅ At least one special character (@$!%*?&)

Example: `SecurePass123!`

## 📊 Database Schema

### Customers Table
```sql
CREATE TABLE customers (
  id TEXT PRIMARY KEY,
  fullname TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  preferences TEXT,
  password_hash TEXT NOT NULL,
  is_verified INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP
)
```

### Providers Table
```sql
CREATE TABLE providers (
  id TEXT PRIMARY KEY,
  business_name TEXT NOT NULL,
  business_email TEXT UNIQUE NOT NULL,
  business_phone TEXT NOT NULL,
  registration_number TEXT UNIQUE NOT NULL,
  kitchen_location TEXT NOT NULL,
  specialties TEXT,
  hygiene_certified INTEGER DEFAULT 0,
  availability TEXT,
  owner_name TEXT NOT NULL,
  owner_phone TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  is_verified INTEGER DEFAULT 0,
  is_approved INTEGER DEFAULT 0,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP
)
```

## 🔒 Security Features

1. **Password Security**
   - Strong password requirements enforced
   - Bcrypt hashing with 10 salt rounds
   - Password never stored in plain text

2. **Authentication**
   - JWT tokens for stateless authentication
   - Configurable token expiration (default: 30 days)
   - Optional "remember me" functionality (90 days)

3. **Authorization**
   - Role-based access control (RBAC)
   - Separate data access per user type
   - protected endpoints with middleware

4. **Rate Limiting**
   - Login attempt rate limiting (5 attempts per 15 minutes)
   - Prevents brute force attacks

5. **Input Validation**
   - Client-side validation (JavaScript)
   - Server-side validation (Express)
   - XSS prevention with sanitization

6. **HTTP Security**
   - Helmet.js for security headers
   - CORS properly configured
   - HTTPS recommended for production

7. **Session Security**
   - Login attempt tracking
   - Last login timestamps
   - Automatic session expiration

## 🎨 Customization

### Change Theme Colors
Edit `css/auth.css` and modify CSS variables:
```css
:root {
  --primary-color: #FF6B35;      /* Change to your brand color */
  --secondary-color: #F7931E;    /* Change to your secondary color */
  --success-color: #28A745;
  --error-color: #DC3545;
}
```

### Modify Validation Rules
Edit `backend/middleware/validation.js` to adjust:
- Password requirements
- Phone number format
- Name validation patterns
- Field length constraints

### Add Additional Fields
1. Update HTML forms with new fields
2. Add validation in `middleware/validation.js`
3. Update database schema in `config/database.js`
4. Update controller logic in `authController.js`

## 📱 Responsive Design

The application is fully responsive and tested on:
- Desktop (1920px, 1366px, 1024px)
- Tablet (768px, 820px)
- Mobile (480px, 375px)

## 🧪 Testing

### Test Customer Registration
1. Go to: http://localhost:5000/customer-register
2. Fill in the form with sample data
3. Verify success message and redirect

### Test Provider Registration
1. Go to: http://localhost:5000/provider-register
2. Complete business information
3. Verify account creation

### Test Login
1. Use credentials from registration
2. Verify JWT token is returned
3. Check token in browser localStorage

### Test API with cURL
```bash
# Register customer
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullname": "Test User",
    "email": "test@example.com",
    "phone": "+1 555 123 4567",
    "address": "123 Test St",
    "password": "TestPass123!",
    "role": "customer"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123!",
    "role": "customer"
  }'

# Get profile (replace TOKEN with actual token)
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer TOKEN"
```

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Change port in .env
PORT=5001
```

### Database Connection Error
```bash
# Ensure data directory exists
mkdir backend/data

# Delete and recreate database
rm backend/data/boxbite.db
npm start
```

### CORS Errors
Update `CORS_ORIGIN` in `.env`:
```env
CORS_ORIGIN=http://localhost:3000,http://localhost:5000
```

### JWT Errors
- Token expired: User needs to login again
- Invalid token: Token may have been tampered with
- Missing token: Authorization header not provided

## 📚 Dependencies

### Frontend
- HTML5
- CSS3
- Vanilla JavaScript (no frameworks)

### Backend
- **express**: Web framework
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT token generation
- **sqlite3**: Database
- **cors**: Cross-origin requests
- **helmet**: Security headers
- **body-parser**: Request parsing
- **dotenv**: Environment variables
- **express-validator**: Input validation
- **uuid**: ID generation
- **validator**: Data validation

## 🚀 Deployment

### Heroku Deployment
```bash
# Create Heroku app
heroku create box-bite-auth

# Set environment variables
heroku config:set JWT_SECRET="your-secret-key"
heroku config:set NODE_ENV=production

# Deploy
git push heroku main

# Check logs
heroku logs --tail
```

### Docker Deployment
Create `Dockerfile`:
```dockerfile
FROM node:18
WORKDIR /app
COPY backend/package*.json ./
RUN npm install
COPY backend/ .
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t box-bite-auth .
docker run -p 5000:5000 box-bite-auth
```

## 📝 Environment Variables Reference

| Variable | Default | Description |
|----------|---------|-------------|
| NODE_ENV | development | Environment mode |
| PORT | 5000 | Server port |
| HOST | localhost | Server hostname |
| JWT_SECRET | (required) | JWT signing key |
| JWT_EXPIRE | 30d | Token expiration time |
| CORS_ORIGIN | http://localhost:5000 | Allowed origins |
| SALT_ROUNDS | 10 | Bcrypt salt rounds |
| MAX_LOGIN_ATTEMPTS | 5 | Max login retries |
| LOGIN_ATTEMPT_WINDOW | 15m | Rate limit window |

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

## 👥 Author

Box Bite Team - Food Subscription Authentication System

## 📞 Support

For issues, feature requests, or questions:
1. Check the Troubleshooting section
2. Review API documentation
3. Check browser console for client-side errors
4. Check server logs for backend errors

## 🎓 Learning Resources

This project demonstrates:
- RESTful API design
- JWT authentication
- Password hashing best practices
- Role-based access control
- Responsive web design
- Form validation (client & server)
- Database design with normalization
- Error handling and logging
- Security best practices
- Production-ready code structure

Perfect for portfolio projects, internship interviews, and job applications!

---

Made with ❤️ for food lovers and entrepreneurs
