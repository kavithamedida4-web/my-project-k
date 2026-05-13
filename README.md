# Box Bite - Food Subscription Service 🍽️

A modern, full-stack food subscription website built with HTML5, CSS3, JavaScript, Node.js, and Express.

## 📋 Project Overview

**Box Bite** is a monthly home food service platform that provides fresh, hygienic, homemade meals. Customers can customize their menu by selecting from various meal types, choose quantities, and subscribe on a monthly basis with flexible payment options.

### Key Features

✅ **Responsive Design** - Works perfectly on mobile, tablet, and desktop  
✅ **Menu Customization** - Select and customize meals for your monthly subscription  
✅ **Flexible Plans** - Three subscription tiers: Starter, Family, and Premium  
✅ **Dark/Light Mode** - Toggle between dark and light themes  
✅ **Form Validation** - Comprehensive client and server-side validation  
✅ **Payment Processing** - Mock payment gateway integration  
✅ **Admin Dashboard** - View statistics and manage subscriptions  
✅ **Beautiful UI** - Food-themed vibrant colors with smooth animations  

---

## 🏗️ Project Structure

```
my project k/
├── index.html                 # Main homepage
├── package.json              # NPM dependencies (backend)
├── css/
│   └── styles.css           # Complete responsive styling
├── js/
│   └── script.js            # Frontend functionality
├── backend/
│   ├── server.js            # Express backend
│   ├── package.json         # Backend dependencies
│   └── data/
│       ├── subscriptions.json  # Subscriptions storage
│       └── messages.json       # Contact messages
└── images/                   # Food gallery images (placeholder)
```

---

## 🚀 Installation & Setup

### Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)
- A modern web browser
- Git (optional)

### Step 1: Install Backend Dependencies

Navigate to the backend directory and install required packages:

```bash
cd backend
npm install
```

This will install:
- **express** - Web framework
- **cors** - Cross-origin support
- **body-parser** - Request parsing
- **dotenv** - Environment variables
- **nodemailer** - Email sending
- **validator** - Data validation

### Step 2: Start the Backend Server

From the backend directory, run:

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

The backend will start at `http://localhost:3000`

### Step 3: Access the Frontend

Open your web browser and navigate to:

```
http://localhost:3000
```

The frontend will automatically be served from the backend.

---

## 📱 Usage Guide

### For Customers

1. **Browse Services** - View the service overview and benefits
2. **Customize Menu** - Select meals from available options (vegetarian, non-vegetarian, seafood)
3. **Choose Plan** - Select from Starter, Family, or Premium subscription
4. **Fill Details** - Enter delivery address and preferred start date
5. **Subscribe** - Complete the subscription form to finalize

### For Admins

Access admin endpoints to view:
- All subscriptions: `http://localhost:3000/api/admin/subscriptions`
- Statistics: `http://localhost:3000/api/admin/statistics`
- Individual subscription: `http://localhost:3000/api/subscription/:id`

---

## 🔌 API Endpoints

### Authentication Note
The backend currently doesn't require authentication for demo purposes. In production, implement proper authentication.

### Subscription Endpoints

#### Create Subscription
```
POST /api/subscribe
Content-Type: application/json

Body:
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "phone": "+919876543210",
  "address": "123 Main St, City, Country",
  "selectedPlan": "Family",
  "startDate": "2025-03-15",
  "meals": [...meal objects],
  "terms": true
}

Response:
{
  "success": true,
  "message": "Subscription created successfully!",
  "subscriptionId": "SUB-1234567890"
}
```

#### Get All Subscriptions (Admin)
```
GET /api/admin/subscriptions

Response:
{
  "success": true,
  "count": 10,
  "subscriptions": [...]
}
```

#### Get Specific Subscription
```
GET /api/subscription/:id

Response:
{
  "success": true,
  "subscription": {...}
}
```

#### Update Subscription
```
PUT /api/subscription/:id
Content-Type: application/json

Body:
{
  "selectedPlan": "Premium",
  "meals": [...],
  "address": "new address"
}

Response:
{
  "success": true,
  "message": "Subscription updated successfully"
}
```

#### Cancel Subscription
```
POST /api/subscription/:id/cancel

Response:
{
  "success": true,
  "message": "Subscription cancelled successfully"
}
```

### Payment Endpoint

#### Process Payment
```
POST /api/payment/process
Content-Type: application/json

Body:
{
  "subscriptionId": "SUB-1234567890",
  "amount": 5999,
  "cardNumber": "4111111111111111"
}

Response:
{
  "success": true,
  "message": "Payment processed successfully",
  "transactionId": "TXN-1234567890"
}
```

### Contact Endpoint

#### Send Contact Message
```
POST /api/contact
Content-Type: application/json

Body:
{
  "name": "John Doe",
  "email": "john@example.com",
  "subject": "Query about subscription",
  "message": "I have a question..."
}

Response:
{
  "success": true,
  "message": "Message received successfully!"
}
```

### Statistics Endpoint

#### Get Statistics (Admin)
```
GET /api/admin/statistics

Response:
{
  "success": true,
  "statistics": {
    "totalSubscriptions": 15,
    "activeSubscriptions": 12,
    "planDistribution": {...},
    "totalRevenue": 89970
  }
}
```

---

## 🎨 Customization Guide

### Change Colors

Edit the CSS variables in `css/styles.css`:

```css
:root {
    --primary-color: #FF6B35;        /* Orange */
    --secondary-color: #F7931E;      /* Warm Orange */
    --success-color: #52B788;        /* Green */
    --accent-color: #00B4DB;         /* Cyan */
}
```

### Add/Remove Meals

Edit the meal data in `js/script.js`:

```javascript
const mealsData = [
    { id: 1, name: 'Butter Chicken', type: 'non-veg', price: 250, emoji: '🍗' },
    // Add more meals here
];
```

### Update Contact Information

Edit the contact details in `index.html`:

```html
<p><a href="tel:+919876543210">+91 98765 43210</a></p>
<p><a href="mailto:info@boxbite.com">info@boxbite.com</a></p>
```

### Modify Pricing

Change plan prices in the pricing section of `index.html` and `backend/server.js`:

```javascript
const prices = {
    'Starter': 2999,
    'Family': 5999,
    'Premium': 8999
};
```

---

## 🌐 Deployment Guide

### Deploy Frontend (GitHub Pages)

1. Create a GitHub repository
2. Push the project to GitHub
3. Go to Settings → Pages
4. Select `main` branch as the source
5. Your site will be live at `https://yourusername.github.io/repository-name`

**Note:** GitHub Pages doesn't support server-side logic. For full functionality, deploy the backend separately.

### Deploy Backend

#### Option 1: Heroku

1. Install Heroku CLI
2. Create a new Heroku app:
   ```
   heroku create your-app-name
   ```
3. Deploy:
   ```
   git push heroku main
   ```

#### Option 2: Railway.app

1. Connect your GitHub repository
2. Select the `backend` directory
3. Set environment variables
4. Deploy

#### Option 3: AWS, Azure, or DigitalOcean

1. Create a virtual machine/instance
2. Install Node.js and npm
3. Clone your repository
4. Run `npm install` and `npm start`
5. Use a reverse proxy (Nginx) to serve the frontend

### Environment Variables

Create a `.env` file in the backend directory:

```env
PORT=3000
NODE_ENV=production
DATABASE_URL=your-database-url
EMAIL_SERVICE=your-email-service
EMAIL_USER=your-email
EMAIL_PASSWORD=your-password
```

---

## 📊 Data Storage

Currently, the application uses JSON files for data storage:

- **subscriptions.json** - Stores all customer subscriptions
- **messages.json** - Stores contact messages

### For Production

Migrate to a database:

1. **MongoDB**
   ```javascript
   const mongoose = require('mongoose');
   mongoose.connect(process.env.MONGODB_URI);
   ```

2. **PostgreSQL**
   ```javascript
   const { Pool } = require('pg');
   const pool = new Pool({ connectionString: process.env.DATABASE_URL });
   ```

3. **MySQL**
   ```javascript
   const mysql = require('mysql2/promise');
   const connection = await mysql.createConnection({...});
   ```

---

## 🔒 Security Best Practices

1. **Input Validation** - Implemented on both frontend and backend
2. **CORS** - Configured for access control
3. **Data Sanitization** - Use `validator.js` for all inputs
4. **HTTPS** - Always use HTTPS in production
5. **Environment Variables** - Never commit sensitive data
6. **Authentication** - Implement JWT or OAuth for admin access
7. **Rate Limiting** - Add rate limiting to API endpoints
8. **CSRF Protection** - Implement CSRF tokens for sensitive operations

---

## 🧪 Testing

### Manual Testing

1. Test form validation
2. Test meal selection
3. Test subscription creation
4. Test payment process
5. Test dark mode toggle
6. Test responsive design on different devices

### API Testing with cURL

```bash
# Test health check
curl http://localhost:3000/api/health

# Create subscription
curl -X POST http://localhost:3000/api/subscribe \
  -H "Content-Type: application/json" \
  -d '{...subscription data...}'

# Get all subscriptions
curl http://localhost:3000/api/admin/subscriptions
```

### Postman Collection

Import the included `postman-collection.json` to test all endpoints.

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find and kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

### Changes Not Reflecting
- Clear browser cache (Ctrl+Shift+Delete)
- Restart the backend server
- Clear local storage: `localStorage.clear()`

### Form Submission Issues
- Check browser console for errors
- Verify backend is running
- Check network tab for API response

### Styling Issues
- Clear CSS cache
- Check for typos in class names
- Verify CSS file is linked correctly

---

## 📚 Technologies Used

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with flexbox, grid, and gradients
- **JavaScript (ES6+)** - Vanilla JS for interactivity

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Body Parser** - Request middleware
- **CORS** - Cross-origin support
- **Validator.js** - Data validation

### Tools & Libraries
- **Font Awesome** - Icons
- **No build tool required** - Pure vanilla tech stack

---

## 📈 Future Enhancements

- [ ] Database integration (MongoDB/PostgreSQL)
- [ ] User authentication and login
- [ ] Real payment gateway (Stripe, PayPal)
- [ ] Email notifications
- [ ] Admin dashboard
- [ ] Customer dashboard
- [ ] Meal ratings and reviews
- [ ] Referral program
- [ ] Mobile app (React Native)
- [ ] SMS notifications
- [ ] Inventory management
- [ ] Delivery tracking

---

## 📄 License

This project is created for educational and portfolio purposes. Feel free to use it as a template for your own projects.

---

## 👨‍💻 Author

**Medida Kavitha**
- Portfolio Website: Box Bite Food Subscription Service
- Email: your.email@example.com
- GitHub: [@yourusername](https://github.com/yourusername)

---

## 📞 Support

For issues, questions, or suggestions:

1. Check the **FAQ** section below
2. Create an **GitHub Issue**
3. Contact via email

### FAQ

**Q: How do I change the subscription prices?**
A: Edit the prices in `index.html` (pricing section) and `backend/server.js` (getPlanPrice function).

**Q: Can I add more meals?**
A: Yes! Add new meal objects to the `mealsData` array in `js/script.js`.

**Q: How do I deploy this?**
A: Follow the deployment guide above for GitHub Pages (frontend) and Heroku/Railway (backend).

**Q: Is the payment process real?**
A: No, it's a mock payment gateway for demo purposes. Integrate a real payment service for production.

**Q: How do I add email notifications?**
A: Use Nodemailer. Update the backend to send emails when subscriptions are created.

---

## 🎉 Getting Started Now!

1. Clone the repository
2. Install dependencies: `npm install` in the backend folder
3. Start the server: `npm start`
4. Open http://localhost:3000 in your browser
5. Explore and enjoy! 🍽️

---

**Thank you for using Box Bite! Enjoy fresh meals! 🍽️💚**
