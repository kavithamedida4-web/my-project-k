# Box Bite - Deployment Guide

Complete guide to deploy Box Bite to various platforms.

---

## 📋 Table of Contents

1. [Local Development](#local-development)
2. [GitHub Pages (Frontend Only)](#github-pages-frontend-only)
3. [Heroku](#heroku)
4. [Railway.app](#railwayapp)
5. [Render.com](#rendercom)
6. [DigitalOcean](#digitalocean)
7. [AWS](#aws)
8. [Production Checklist](#production-checklist)

---

## Local Development

### Prerequisites
- Node.js v14+ ([Download](https://nodejs.org/))
- Git ([Download](https://git-scm.com/))

### Setup

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/box-bite.git
cd box-bite

# 2. Install backend dependencies
cd backend
npm install

# 3. Create environment file
cp .env.example .env

# 4. Start the backend server
npm start
```

Your application will be available at: `http://localhost:3000`

### Development Commands

```bash
# Start with auto-reload (requires nodemon)
npm run dev

# Run tests
npm test

# Check for errors
npm run lint
```

---

## GitHub Pages (Frontend Only)

**Suitable for:** Static frontend hosting only (backend must be hosted elsewhere)

### Step 1: Prepare Repository

```bash
# Create a new GitHub repository
git init
git add .
git commit -m "Initial commit: Box Bite project"
git remote add origin https://github.com/yourusername/box-bite.git
git push -u origin main
```

### Step 2: Configure GitHub Pages

1. Go to your repository on GitHub
2. Click **Settings**
3. Scroll to **Pages** (left sidebar)
4. Under "Source", select `main` branch
5. Click **Save**

Your site will be available at: `https://yourusername.github.io/box-bite/`

### Step 3: Update API Endpoints

In `js/script.js`, update the API base URL:

```javascript
// For production
const API_BASE_URL = 'https://your-backend-domain.com';

// Functions should use:
fetch(`${API_BASE_URL}/api/subscribe`, {...})
```

### Step 4: Add Custom Domain (Optional)

1. In **Settings → Pages**, add your custom domain
2. Update DNS records at your domain registrar
3. Enable HTTPS

---

## Heroku

**Note:** Heroku free tier has been discontinued. Consider Railway or Render instead.

### Prerequisites
- Heroku CLI ([Download](https://devcenter.heroku.com/articles/heroku-cli))
- GitHub account

### Deployment

```bash
# 1. Login to Heroku
heroku login

# 2. Create a new Heroku app
heroku create your-app-name

# 3. Set environment variables
heroku config:set PORT=3000
heroku config:set NODE_ENV=production

# 4. Deploy
git push heroku main

# 5. Check logs
heroku logs --tail
```

Your backend will be available at: `https://your-app-name.herokuapp.com/`

### Enable Web Dyno

```bash
heroku ps:scale web=1
```

### View App

```bash
heroku open
```

---

## Railway.app

**Suitable for:** Full-stack deployment (frontend + backend)

### Step 1: Create Railway Account

Visit [Railway.app](https://railway.app) and sign up with GitHub.

### Step 2: Deploy Backend

```bash
# 1. Install Railway CLI
npm i -g @railway/cli

# 2. Login to Railway
railway login

# 3. Create a new project
railway init

# 4. Link project
railway link

# 5. Deploy
git push origin main
```

Railway will automatically detect Node.js and start the server.

### Step 3: Set Environment Variables

1. Open your Railway project dashboard
2. Click **Variables**
3. Add:
   - `PORT=3000`
   - `NODE_ENV=production`
   - Other environment variables

### Step 4: Deploy Frontend

Option A: Static hosting through Railway
```bash
# Add static middleware to server.js
app.use(express.static('public'));
```

Option B: Deploy to GitHub Pages separately

Your backend will be available at: `https://your-project-name.up.railway.app/`

---

## Render.com

**Suitable for:** Backend and frontend deployment

### Step 1: Create Render Account

Visit [Render.com](https://render.com) and sign up with GitHub.

### Step 2: Deploy Backend

1. Click **New → Web Service**
2. Connect your GitHub repository
3. Fill in deployment details:
   - **Name:** box-bite-backend
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Click **Create Web Service**

### Step 3: Set Environment Variables

1. Go to **Environment**
2. Add:
   - `PORT=3000`
   - `NODE_ENV=production`

### Step 4: Deploy Frontend

Option A: Deploy as static site
1. Click **New → Static Site**
2. Connect repository
3. Build command: (leave empty)
4. Publish directory: `.` (root)

Option B: Serve from backend using express.static

Your backend will be available at: `https://box-bite-backend.onrender.com/`

---

## DigitalOcean

**Suitable for:** Full control, more expensive than alternatives

### Step 1: Create Droplet

1. Log in to DigitalOcean
2. Click **Create → Droplet**
3. Select:
   - **Image:** Ubuntu 22.04
   - **Size:** $5/month (1 GB RAM)
   - **Region:** Choose nearest
4. Click **Create Droplet**

### Step 2: Setup Server

```bash
# SSH into your droplet
ssh root@your_server_ip

# Update system
apt update && apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt install -y nodejs

# Install PM2 (process manager)
npm install -g pm2

# Install Nginx (reverse proxy)
apt install -y nginx
```

### Step 3: Deploy Application

```bash
# Clone repository
git clone https://github.com/yourusername/box-bite.git
cd box-bite/backend

# Install dependencies
npm install

# Start with PM2
pm2 start server.js --name "box-bite"
pm2 startup
pm2 save
```

### Step 4: Configure Nginx

Edit `/etc/nginx/sites-available/default`:

```nginx
server {
    listen 80 default_server;
    server_name your-domain.com www.your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Restart Nginx:
```bash
systemctl restart nginx
```

### Step 5: Enable HTTPS

```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d your-domain.com
```

### Monitor Application

```bash
# View logs
pm2 logs box-bite

# Monitor
pm2 monit
```

---

## AWS

**Suitable for:** Enterprise-grade deployment

### Option 1: Elastic Beanstalk

```bash
# 1. Install AWS CLI and EB CLI
pip install awsebcli

# 2. Initialize Elastic Beanstalk
eb init -p "Node.js 18" box-bite

# 3. Create environment
eb create box-bite-env

# 4. Deploy
eb deploy

# 5. Open application
eb open
```

### Option 2: EC2 + RDS

1. Launch EC2 instance (same as DigitalOcean)
2. Create RDS database
3. Connect application to RDS
4. Configure security groups
5. Deploy application

---

## Production Checklist

Before deploying to production:

### Code

- [ ] All console.log removed or set to development mode only
- [ ] Error handling implemented for all API calls
- [ ] Input validation on both frontend and backend
- [ ] SQL injection prevention (if using database)
- [ ] XSS prevention (sanitize user inputs)
- [ ] CSRF tokens implemented

### Configuration

- [ ] Environment variables configured
- [ ] Sensitive data not in code
- [ ] Database credentials secure
- [ ] API keys not exposed
- [ ] CORS properly configured for production domain
- [ ] Rate limiting implemented

### Security

- [ ] HTTPS enabled
- [ ] Security headers set (Content-Security-Policy, X-Frame-Options, etc.)
- [ ] Authentication implemented for admin endpoints
- [ ] Session management configured
- [ ] Password hashing (bcrypt) if using authentication
- [ ] Database backups configured

### Performance

- [ ] Database indexes created
- [ ] API response times optimized
- [ ] Frontend assets minified
- [ ] Caching implemented
- [ ] CDN for static assets (optional)
- [ ] Monitoring and logging configured

### Testing

- [ ] Unit tests written and passing
- [ ] Integration tests passing
- [ ] End-to-end tests passing
- [ ] Load testing completed
- [ ] Security testing (OWASP)
- [ ] Cross-browser testing

### Deployment

- [ ] Backup strategy in place
- [ ] Rollback procedure documented
- [ ] Monitoring alerts configured
- [ ] Error tracking (Sentry, etc.) configured
- [ ] Analytics configured
- [ ] Documentation updated

---

## Environment Variables for Production

### Minimal Setup

```env
NODE_ENV=production
PORT=3000
CORS_ORIGIN=https://your-domain.com
```

### Full Setup

```env
# Server
NODE_ENV=production
PORT=3000
APP_NAME=Box Bite

# Database
DB_TYPE=postgres
DATABASE_URL=postgresql://user:pass@host:5432/boxbite

# Security
ADMIN_SECRET=your-secure-secret-key
JWT_SECRET=your-jwt-secret-key

# Email
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password

# Payment
STRIPE_KEY=your-stripe-secret-key
STRIPE_WEBHOOK=your-webhook-secret

# CORS
CORS_ORIGIN=https://your-domain.com

# Monitoring
SENTRY_DSN=your-sentry-dsn
LOG_LEVEL=info
```

---

## Monitoring Tools

### Free Tier

- **Uptime:** [UptimeRobot](https://uptimerobot.com)
- **Error Tracking:** [Sentry](https://sentry.io)
- **Analytics:** [Google Analytics](https://analytics.google.com)
- **Performance:** [New Relic](https://newrelic.com)
- **Logs:** [LogRocket](https://logrocket.com)

### Paid Options

- **Full Stack:** Datadog, New Relic
- **Application Performance:** AppDynamics
- **Real User Monitoring:** Splunk

---

## Scaling

### Vertical Scaling
- Increase server RAM/CPU
- Upgrade database instance

### Horizontal Scaling
- Load balancing (Nginx, HAProxy)
- Database replication
- Redis caching
- CDN for assets

### Database Optimization
- Indexing
- Query optimization
- Connection pooling
- Caching layer (Redis)

---

## Troubleshooting

### Application Not Starting

```bash
# Check logs
pm2 logs box-bite

# Restart application
pm2 restart box-bite

# Check Node.js version
node --version

# Manual test
node backend/server.js
```

### Database Connection Issues

```bash
# Test connection
node -e "const pg = require('pg'); const pool = new pg.Pool({...}); pool.query('SELECT 1', (err) => console.log(err ? 'Failed' : 'Success'));"

# Check DATABASE_URL format
echo $DATABASE_URL
```

### CORS Errors

1. Verify CORS_ORIGIN matches frontend domain
2. Check Allow-Origin headers in server.js
3. Test with Postman

### High CPU/Memory Usage

1. Check for memory leaks: `node --inspect backend/server.js`
2. Use Chrome DevTools to debug
3. Implement caching for frequent queries

---

## Cost Comparison

| Platform | Free Tier | Starter |
|----------|-----------|---------|
| Railway.app | $5 credit/month | $5-50/month |
| Render.com | $0.10/hour | $7+/month |
| Heroku | ❌ Discontinued | $7-50/month |
| DigitalOcean | $5 credit | $5-40/month |
| AWS | 1 year free | $0.01+/month |
| Vercel | ✓ (Frontend only) | $20+/month |

---

## Recommended Setup

### For Development
- Local machine with Node.js

### For MVP/Demo
- Railway.app or Render.com for backend
- GitHub Pages for frontend
- **Cost:** ~$5-7/month

### For Production
- Managed database (RDS, MongoDB Atlas)
- Load balancer (AWS ALB, Nginx)
- Caching layer (Redis)
- CDN (CloudFront, Cloudflare)
- Monitoring (Datadog, NewRelic)
- **Cost:** $50-500+/month

---

## Quick Deploy Script

```bash
#!/bin/bash

# Deploy to Railway
railway login
railway init
railway link
git add .
git commit -m "Deploy to production"
git push origin main

# Wait for deployment
echo "Checking deployment status..."
sleep 30

# Open application
railway open
```

Save as `deploy.sh` and run: `bash deploy.sh`

---

## Support Resources

- [Railway Documentation](https://docs.railway.app/)
- [Render Documentation](https://render.com/docs)
- [DigitalOcean Tutorials](https://www.digitalocean.com/community/tutorials)
- [AWS Documentation](https://docs.aws.amazon.com/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)

---

**Last Updated:** March 14, 2025
**Deployment Version:** 1.0.0
