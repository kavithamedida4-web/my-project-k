# Box Bite Authentication System - Deployment Guide

Complete instructions for deploying the Box Bite authentication system to production.

---

## 🚦 Pre-Deployment Checklist

### Security & Configuration
- [ ] Change `JWT_SECRET` to a strong random key
- [ ] Set `NODE_ENV=production`
- [ ] Update `CORS_ORIGIN` to your domain
- [ ] Generate HTTPS certificate (SSL/TLS)
- [ ] Configure database backups
- [ ] Review and update all `.env` variables
- [ ] Enable HTTPS only
- [ ] Set secure cookie flags
- [ ] Review and update rate limiting values
- [ ] Configure logging and monitoring

### Code Quality
- [ ] Run tests and verify all pass
- [ ] Check for console.log statements (remove/replace with logger)
- [ ] Verify no hardcoded tokens or secrets
- [ ] Minify CSS and JavaScript (optional)
- [ ] Enable gzip compression
- [ ] Set cache headers appropriately

### Database
- [ ] Backup current database
- [ ] Verify all migrations run
- [ ] Test database recovery procedure
- [ ] Set up automated backups
- [ ] Monitor database size
- [ ] Enable query logging for debugging

### Infrastructure
- [ ] Choose hosting platform
- [ ] Configure domain DNS
- [ ] Set up SSL certificate
- [ ] Configure firewall rules
- [ ] Set up monitoring and alerts
- [ ] Configure auto-scaling (if needed)
- [ ] Set up CDN for static files (optional)

---

## 🔑 Step 1: Generate Secure JWT Secret

Do NOT use the default JWT secret in production!

### Option 1: OpenSSL (Linux/Mac)
```bash
openssl rand -base64 32
# Output: xR5kL9mP2qW4vB8nC1jH6sT3yF7zD0eA9mK2lB5pS8=
```

### Option 2: Node.js
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### Option 3: Online Generator
- Use an online cryptographic generator
- Ensure it's from a trusted source

**Action**: Copy the generated secret and add to your `.env`:
```env
JWT_SECRET=xR5kL9mP2qW4vB8nC1jH6sT3yF7zD0eA9mK2lB5pS8=
```

---

## 🌐 Step 2: Configure Environment

### Update `.env` File

```env
# Environment
NODE_ENV=production
PORT=5000

# Server
HOST=0.0.0.0

# Database
DB_PATH=/data/boxbite.db

# Security - CHANGE THESE!
JWT_SECRET=your_generated_secret_key_here
JWT_EXPIRE=30d
JWT_REFRESH_EXPIRE=90d

# CORS - Update to your domain
CORS_ORIGIN=https://yourdomain.com,https://www.yourdomain.com

# Database Security
SALT_ROUNDS=12

# Rate Limiting
MAX_LOGIN_ATTEMPTS=5
LOGIN_ATTEMPT_WINDOW=15m

# Session
SESSION_SECRET=another_random_secret_here
REMEMBER_ME_DAYS=30

# Logging
LOG_LEVEL=info
LOG_FILE=/var/log/boxbite/app.log

# Email (if implementing)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

---

## 🔐 Step 3: SSL/HTTPS Setup

### Using Let's Encrypt (Free)

1. **Install Certbot**
```bash
# Ubuntu/Debian
sudo apt-get install certbot python3-certbot-nginx

# Or with snap
sudo snap install --classic certbot
```

2. **Generate Certificate**
```bash
sudo certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com
```

3. **Update Node with SSL**

Create `backend/https-server.js`:
```javascript
const https = require('https');
const fs = require('fs');
const app = require('./server');

const options = {
  key: fs.readFileSync('/etc/letsencrypt/live/yourdomain.com/privkey.pem'),
  cert: fs.readFileSync('/etc/letsencrypt/live/yourdomain.com/fullchain.pem')
};

https.createServer(options, app).listen(443, () => {
  console.log('HTTPS Server running on port 443');
});
```

4. **Auto-Renewal**
```bash
sudo certbot renew --dry-run
```

### Alternative: Nginx as Reverse Proxy

Install Nginx and configure:

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Reload Nginx:
```bash
sudo systemctl reload nginx
```

---

## 🚀 Step 4: Deployment Platforms

### Heroku Deployment

1. **Install Heroku CLI**
```bash
npm install -g heroku
heroku login
```

2. **Create Heroku App**
```bash
heroku create box-bite-auth
# Or: heroku create (auto-generated name)
```

3. **Add Database Volume** (for SQLite persistence)
```bash
# Heroku doesn't have persistent filesystem
# Use PostgreSQL instead (free tier available)
heroku addons:create heroku-postgresql:hobby-dev
```

4. **Update Server for PostgreSQL**
```bash
npm install pg
# Update database.js to use PostgreSQL
```

5. **Set Environment Variables**
```bash
heroku config:set JWT_SECRET=your_generated_secret
heroku config:set NODE_ENV=production
heroku config:set CORS_ORIGIN=https://yourdomain.com
```

6. **Deploy**
```bash
git push heroku main
# Or: git push heroku master
```

7. **View Logs**
```bash
heroku logs --tail
```

### AWS Elastic Beanstalk

1. **Install EB CLI**
```bash
pip install awsebcli
```

2. **Initialize**
```bash
cd backend
eb init -p node.js-18 box-bite-auth --region us-east-1
```

3. **Create Environment**
```bash
eb create production
```

4. **Configure Environment Variables**
```bash
eb setenv JWT_SECRET=your_secret NODE_ENV=production
```

5. **Deploy**
```bash
eb deploy
```

### DigitalOcean App Platform

1. **Connect GitHub**
   - Link your repository to DigitalOcean

2. **Create App**
   - App Platform → Create App
   - Select your repository
   - Choose backend folder

3. **Configure**
   - Set environment variables in UI
   - Configure database (PostgreSQL)
   - Set up domains

4. **Deploy**
   - Push to GitHub main branch
   - Auto-deploys

### Docker Deployment

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY backend/package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application
COPY backend/ .

# Create data directory
RUN mkdir -p data

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/api/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Start application
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t box-bite-auth .
docker run -p 5000:5000 \
  -e JWT_SECRET=your_secret \
  -e NODE_ENV=production \
  -v boxbite-data:/app/data \
  box-bite-auth
```

Docker Compose (`docker-compose.yml`):
```yaml
version: '3.8'

services:
  app:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      JWT_SECRET: ${JWT_SECRET}
      NODE_ENV: production
      CORS_ORIGIN: https://yourdomain.com
    volumes:
      - data:/app/data
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:5000/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3

volumes:
  data:
```

Run: `docker-compose up -d`

---

## 📊 Step 5: Database Migration

### From SQLite to PostgreSQL

1. **Install PostgreSQL Client**
```bash
npm install pg
```

2. **Create Migration Script**

`migrate-to-postgres.js`:
```javascript
const sqlite3 = require('sqlite3');
const { Pool } = require('pg');

const sqliteDb = new sqlite3.Database('./data/boxbite.db');
const pgPool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Export SQLite data
function exportSQLiteData() {
  return new Promise((resolve, reject) => {
    // Query SQLite tables
    // Export to JSON/CSV
    resolve(data);
  });
}

// Import to PostgreSQL
async function importToPostgres(data) {
  // Create tables in PostgreSQL
  // Insert data
}

// Run migration
(async () => {
  const data = await exportSQLiteData();
  await importToPostgres(data);
  console.log('Migration complete!');
})();
```

3. **Run Migration**
```bash
node migrate-to-postgres.js
```

---

## 📈 Step 6: Monitoring & Logging

### Setup Logging

Update `server.js`:
```javascript
const fs = require('fs');
const path = require('path');

// Create logs directory
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

// Log to file
const logFile = path.join(logsDir, 'app.log');
const logger = console;

// Override console.log
const originalLog = console.log;
console.log = function(...args) {
  const timestamp = new Date().toISOString();
  const message = `[${timestamp}] ${args.join(' ')}\n`;
  fs.appendFileSync(logFile, message);
  originalLog.apply(console, args);
};
```

### Setup Monitoring

**With Datadog**:
```bash
npm install @datadog/browser-rum
```

**With Sentry** (Error tracking):
```bash
npm install @sentry/node
```

Initialize in server.js:
```javascript
const Sentry = require("@sentry/node");

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
});
```

---

## 🔄 Step 7: CI/CD Pipeline

### GitHub Actions

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: cd backend && npm install
      - run: cd backend && npm test

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - run: git push heroku main
```

---

## 💾 Step 8: Backup Strategy

### Automated Backups

**Daily SQLite Backup**:
```bash
#!/bin/bash
# backup.sh
BACKUP_DIR="/backups/boxbite"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

# Copy database
cp /app/data/boxbite.db $BACKUP_DIR/boxbite_$DATE.db

# Keep last 30 days
find $BACKUP_DIR -name "boxbite_*.db" -mtime +30 -delete

echo "Backup completed: $BACKUP_DIR/boxbite_$DATE.db"
```

Add to crontab:
```bash
0 2 * * * /path/to/backup.sh
```

**PostgreSQL Backup**:
```bash
#!/bin/bash
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql
# Upload to cloud storage
```

---

## 🔐 Step 9: Security Hardening

### Add to `server.js`

```javascript
// Security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// HTTPS redirect
app.use((req, res, next) => {
  if (process.env.NODE_ENV === 'production' && !req.secure) {
    return res.redirect(`https://${req.headers.host}${req.url}`);
  }
  next();
});

// Rate limit all routes
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);
```

### Database Security

```sql
-- PostgreSQL user with limited permissions
CREATE USER boxbite_app WITH PASSWORD 'strong_password';
GRANT CONNECT ON DATABASE boxbite TO boxbite_app;
GRANT USAGE ON SCHEMA public TO boxbite_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO boxbite_app;
```

---

## ✅ Step 10: Post-Deployment Verification

### Health Checks

```bash
# Check API health
curl https://yourdomain.com/api/health

# Expected response:
# {
#   "success": true,
#   "message": "Box Bite Authentication Server is running",
#   "timestamp": "2024-03-03T...",
#   "environment": "production"
# }
```

### Test Endpoints

```bash
# Test registration
curl -X POST https://yourdomain.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{...}'

# Test login
curl -X POST https://yourdomain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{...}'
```

### Monitor Logs

```bash
# Heroku
heroku logs --tail

# SSH to server
ssh user@your-server
tail -f /var/log/boxbite/app.log

# Docker
docker logs -f container_id
```

---

## 🔄 Step 11: Continuous Monitoring

### Set Up Alerts

**Email Alerts**:
- High CPU usage (>80%)
- High memory usage (>85%)
- Database errors
- Login failures (> 10 in 5 min)
- High response times (>2s)

**Uptime Monitoring**:
- UptimeRobot (free)
- Pingdom
- StatusPage.io

Configure to monitor: `https://yourdomain.com/api/health`

---

## 📱 Step 12: Frontend Deployment

Update frontend API URL:

`js/auth.js`:
```javascript
const API_BASE_URL = 'https://yourdomain.com/api/auth';
```

Deploy frontend:
- Vercel: `vercel deploy`
- Netlify: `netlify deploy`
- GitHub Pages: Static hosting
- S3 + CloudFront: AWS CDN

---

## 🚨 Emergency Procedures

### Rollback

```bash
# Heroku
heroku releases
heroku rollback v5

# Docker
docker pull image:previous-tag
docker run ... image:previous-tag

# Git
git revert commit-hash
git push
```

### Database Recovery

```bash
# Restore from backup
cp /backups/boxbite/boxbite_backup.db /app/data/boxbite.db

# Verify integrity
sqlite3 /app/data/boxbite.db ".schema"
```

### Incident Response

1. Identify issue from logs
2. Scale up resources if needed
3. Apply temporary fix
4. Implement permanent solution
5. Deploy update
6. Monitor for regression
7. Document incident

---

## 📊 Performance Optimization

### Database Tuning
```sql
-- Add indexes
CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_providers_business_email ON providers(business_email);
CREATE INDEX idx_login_attempts_email ON login_attempts(email);
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);
```

### Caching Strategy
```javascript
// Cache token verification
const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 600 }); // 10 min

app.get('/api/auth/profile', (req, res) => {
  const cached = cache.get(req.user.userId);
  if (cached) return res.json(cached);
  
  // Fetch and cache
  // ...
});
```

### Load Balancing
- Use Nginx/HAProxy for multiple server instances
- Configure health checks
- Set up failover

---

## 📝 Deployment Checklist

Final checklist before going live:

- [ ] All environment variables configured
- [ ] SSL certificate installed
- [ ] Database backups configured
- [ ] Monitoring and alerts set up
- [ ] Logging configured
- [ ] Security hardening applied
- [ ] Rate limiting enabled
- [ ] CORS properly configured
- [ ] API tested from production domain
- [ ] Frontend points to production API
- [ ] CDN configured (if using)
- [ ] DNS records updated
- [ ] SSL certificate auto-renewal set up
- [ ] Team notified of deployment
- [ ] Rollback plan documented
- [ ] Incident response plan prepared

---

## 🎉 Congratulations!

Your Box Bite Authentication System is now in production!

### What's Next?

1. Monitor logs daily for first week
2. Gather user feedback
3. Optimize performance based on metrics
4. Plan additional features
5. Schedule security audits
6. Plan database optimization

---

## 📞 Support Resources

- [Express.js Deployment Guide](https://expressjs.com/en/advanced/best-practice-performance.html)
- [Node.js Production Best Practices](https://nodejs.org/en/docs/guides/nodejs-docker-webapp/)
- [OWASP Top 10 Security](https://owasp.org/)
- [RFC 6750 - OAuth 2.0 Bearer Token Usage](https://tools.ietf.org/html/rfc6750)

---

Good luck with your deployment! 🚀
