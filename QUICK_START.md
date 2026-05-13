# Box Bite Authentication System - Quick Start Guide

## ⚡ 5-Minute Setup

### Step 1: Install Dependencies (1 minute)
```bash
cd backend
npm install
```

### Step 2: Start Server (30 seconds)
```bash
npm start
```

You should see:
```
╔════════════════════════════════════════╗
║  🍱 BOX BITE AUTHENTICATION SERVER   ║
╚════════════════════════════════════════╝

✓ Server running at: http://localhost:5000
```

### Step 3: Open in Browser
Visit: **http://localhost:5000/login**

---

## 🧪 Quick Test

### Test 1: Register as Customer
1. Go to http://localhost:5000/customer-register
2. Fill the form:
   - Name: `John Doe`
   - Email: `john@test.com`
   - Phone: `+1 555 123 4567`
   - Address: `123 Main St, New York, NY 10001`
   - Select some preferences
   - Password: `SecurePass123!`
3. Click "Create Account"
4. You should see success message

### Test 2: Register as Provider
1. Go to http://localhost:5000/provider-register
2. Fill the form:
   - Business Name: `Amazing Kitchen`
   - Email: `kitchen@test.com`
   - Phone: `+1 555 987 6543`
   - Registration: `REG123456`
   - Location: `456 Food Street, New York, NY 10002`
   - Select specialties
   - Owner Name: `Jane Smith`
   - Owner Phone: `+1 555 888 9999`
   - Password: `SecurePass123!`
3. Click "Start Your Journey"
4. You should see success message

### Test 3: Login
1. Go to http://localhost:5000/login
2. Choose role (Customer)
3. Enter email: `john@test.com`
4. Enter password: `SecurePass123!`
5. Click "Sign In"
6. Token stored in browser localStorage

---

## 🔐 Default Test Credentials

After registration, use your credentials to login.

Pre-created accounts (if using test data):
- None by default, register your own above

---

## 📊 Database

The database is automatically created at: `backend/data/boxbite.db`

View database:
- Use SQLite browser or command line
- Or check the schema in `backend/config/database.js`

---

## 🛠️ Development Mode

For auto-reload during development:
```bash
cd backend
npm run dev
```

This uses `nodemon` to automatically restart server on file changes.

---

## 📝 Configuration

Edit `backend/.env` to customize:

```env
PORT=5000                        # Server port
NODE_ENV=development             # development or production
JWT_SECRET=your-secret-key       # Change for production!
JWT_EXPIRE=30d                   # Token expiration
CORS_ORIGIN=http://localhost:5000 # Allowed origins
```

---

## 🔌 API Quick Reference

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullname": "John Doe",
    "email": "john@example.com",
    "phone": "+1 555 123 4567",
    "address": "123 Main St",
    "password": "SecurePass123!",
    "role": "customer"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123!",
    "role": "customer"
  }'
```

Response includes `token` - save this for authorized requests.

### Get Profile (needs token)
```bash
curl -X GET http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## ✅ Checklist

- [ ] Node.js installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] Dependencies installed (`npm install` in backend/)
- [ ] Server running (`npm start`)
- [ ] Can access http://localhost:5000/login
- [ ] Can register as customer
- [ ] Can register as provider
- [ ] Can login with credentials
- [ ] Database file created (backend/data/boxbite.db)

---

## 🐛 Common Issues & Fixes

### Port 5000 Already in Use
```bash
# Change port in backend/.env
PORT=5001
```

### Module Not Found Errors
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Can't Connect to Server
- Check server is running
- Check PORT in .env
- Check firewall isn't blocking port
- Try: http://localhost:5000/api/health

### Database Errors
```bash
# Delete database and restart
rm backend/data/boxbite.db
npm start
```

---

## 📚 Next Steps

1. **Frontend Dashboard**: Create customer and provider dashboard pages
2. **Menu Management**: Allow providers to manage food menus
3. **Subscription Management**: Handle monthly subscriptions
4. **Payment Integration**: Add payment processing
5. **Email Notifications**: Send verification and reset emails
6. **Admin Panel**: Create admin dashboard for user management

---

## 🎓 Learning Path

This project teaches:
1. ✅ REST API design
2. ✅ JWT authentication
3. ✅ Password hashing (bcrypt)
4. ✅ Database design (SQLite)
5. ✅ Form validation (client & server)
6. ✅ Role-based access control
7. ✅ Responsive web design
8. ✅ Security best practices

Perfect for portfolio projects and interviews!

---

## 📞 Need Help?

1. Check AUTHENTICATION_README.md for detailed docs
2. Check server logs for errors
3. Open browser console (F12) for client-side errors
4. Review code comments in source files
5. Check API response status codes

---

## 🚀 Production Deployment

### Before going live, remember to:

1. **Change JWT_SECRET**
```bash
# Generate strong secret
openssl rand -base64 32
# Add to .env
JWT_SECRET=your_generated_secret
```

2. **Enable HTTPS**
- Get SSL certificate (Let's Encrypt)
- Update frontend API_BASE_URL to https

3. **Update CORS_ORIGIN**
```env
CORS_ORIGIN=https://yourdomain.com
```

4. **Set NODE_ENV**
```env
NODE_ENV=production
```

5. **Enable Email**
- Configure SMTP_HOST, SMTP_USER, SMTP_PASS
- Uncomment email sending in authController.js

6. **Database Backup**
- Regular backups of boxbite.db
- Consider PostgreSQL/MySQL for production

---

Enjoy building! 🍱✨

---

## ✅ What You Should See

1. **Homepage loads** ✅
   - Orange navbar with Box Bite logo
   - Hero section with "Fresh Meals Delivered"
   - Dark mode toggle in top-right
   - Hamburger menu on mobile

2. **Services Section** ✅
   - 6 service cards describing the service

3. **Menu Section** ✅
   - Filter buttons (All, Vegetarian, Non-Veg, Seafood)
   - 10 meal options with emoji icons
   - Selection counter on the right

4. **Pricing Section** ✅
   - 3 subscription plans with prices
   - Family plan highlighted as "Popular"

5. **Subscription Form** ✅
   - Name, email, phone, address fields
   - Plan dropdown
   - Start date picker
   - Terms checkbox
   - Submit button

---

## 🧪 Quick Test

### Test Meal Selection
1. Click "All" filter - see all 10 meals
2. Click "Vegetarian" - see only 4 vegetarian meals
3. Click checkbox next to a meal - count increases
4. Click same checkbox again - count decreases

### Test Dark Mode
1. Click moon icon (🌙) in top-right navbar
2. Page colors invert (dark background, light text)
3. Click sun icon (☀️) to return to light mode
4. Refresh page - mode is remembered!

### Test Form
1. Scroll to "Subscribe" section
2. Fill in all fields:
   - Name: "John Doe"
   - Email: "john@example.com"
   - Phone: "+919876543210"
   - Address: "123 Main Street, City, Country"
   - Plan: Select "Family"
   - Start Date: Pick a future date
3. Check "I agree to terms"
4. Click "Complete Subscription"
5. See success message! ✅

### Test Backend API

In a new terminal:

```bash
# Test API is working
curl http://localhost:3000/api/health

# Should return:
# {"success":true,"message":"API is running"}
```

---

## 📁 Project Files

```
my project k/
├── index.html              ← Main webpage
├── README.md               ← Full documentation
├── API_DOCUMENTATION.md    ← API reference
├── DEPLOYMENT.md           ← How to deploy
├── PROJECT_SUMMARY.md      ← This project explained
├── QUICK_START.md          ← This file
│
├── css/
│   └── styles.css         ← Styling (1000+ lines)
│
├── js/
│   └── script.js          ← Functionality (500+ lines)
│
└── backend/
    ├── server.js          ← API server
    ├── package.json       ← Dependencies
    ├── .env.example       ← Environment template
    └── data/
        ├── subscriptions.json  ← Saved subscriptions
        └── messages.json       ← Contact messages
```

---

## 🔄 Development Workflow

### Option 1: Simple (Single Terminal)

```bash
cd backend
npm start
# Visit http://localhost:3000
```

### Option 2: Development with Auto-Reload

```bash
cd backend
npm run dev        # Uses nodemon for auto-restart
```

### Option 3: Frontend Separately

```bash
# Terminal 1: Backend
cd backend
npm start

# Terminal 2: Frontend (optional, for live reload)
npm install -g live-server
cd ..
live-server
# Visits http://127.0.0.1:8080
```

---

## 📊 Data Storage

When you create a subscription:
- Data is saved to `/backend/data/subscriptions.json`
- File created automatically if missing
- Survives server restarts
- Can view raw data by opening the file

---

## 🎨 Customization

### Change Colors

Edit `css/styles.css` lines 1-15:

```css
:root {
    --primary-color: #FF6B35;      /* Orange */
    --secondary-color: #F7931E;    /* Orange */
    --accent-color: #00B4DB;       /* Cyan */
}
```

### Add More Meals

Edit `js/script.js` around line 40:

```javascript
const mealsData = [
    { id: 1, name: 'Butter Chicken', type: 'non-veg', price: 250, emoji: '🍗' },
    { id: 2, name: 'Dal Makhani', type: 'vegetarian', price: 200, emoji: '🍚' },
    // Add more meals here
];
```

### Change Pricing

Edit `index.html` pricing section and `backend/server.js`:

```javascript
// In server.js, around line 60
function getPlanPrice(plan) {
    const prices = {
        'Starter': 2999,      // Change these
        'Family': 5999,
        'Premium': 8999
    };
    return prices[plan];
}
```

---

## 🐛 Troubleshooting

### "Port 3000 already in use"

```bash
# Windows PowerShell
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process

# MacOS/Linux
lsof -ti:3000 | xargs kill -9
```

Then run `npm start` again.

### "Cannot find module express"

Make sure you're in the backend folder:
```bash
cd backend
npm install
```

### Changes not showing on page

1. Hard refresh browser: `Ctrl+Shift+R` (Cmd+Shift+R on Mac)
2. Clear cache: DevTools → Application → Clear storage
3. Restart backend: Stop and run `npm start` again

### Form submission shows error

1. Check browser console: `F12 → Console tab`
2. Verify backend is running
3. Check that all form fields are filled correctly

---

## 📞 Getting Help

### Check Documentation
1. [README.md](README.md) - Features and setup
2. [API_DOCUMENTATION.md](API_DOCUMENTATION.md) - All API endpoints
3. [DEPLOYMENT.md](DEPLOYMENT.md) - How to deploy
4. [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - What's in the project

### Check Code Comments
- Open `backend/server.js` for API logic
- Open `js/script.js` for frontend logic
- Lines are commented where needed

### Common Issues
- Port in use? See Troubleshooting above
- Form not working? Check browser console (F12)
- Data not saving? Check `/backend/data/subscriptions.json`

---

## 🎯 Next Steps

### Immediate (Today)
1. ✅ Get it running locally
2. ✅ Test all features
3. ✅ Play with customization

### This Week
1. Deploy to [Railway.app](https://railway.app) or [Render.com](https://render.com)
2. Add to GitHub portfolio
3. Share with friends/employers

### This Month
1. Add real food images
2. Set up email notifications
3. Deploy with custom domain
4. Add to resume/portfolio

### Future
1. Real payment processing
2. User accounts
3. Admin dashboard
4. Mobile app

---

## 🎉 You're Ready!

```bash
# One command to get started:
cd backend && npm install && npm start
```

Then visit `http://localhost:3000` 🎉

Celebrate! You have a complete full-stack app running! 🚀

---

## 📧 Questions?

- Review the comprehensive documentation files
- Check the code comments
- Test API endpoints with curl
- Try customizing colors/content
- Deploy and show it off! 💪

---

**Enjoy Building! 🍽️💻**

Created: March 14, 2025
Version: 1.0.0
