/**
 * ============================================
 * BOX BITE - Express Backend Server
 * Secure Authentication System
 * ============================================
 */

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || 'localhost';

// Import database
const { db } = require('./config/database');

// ============================================
// SECURITY MIDDLEWARE
// ============================================

// Helmet for security headers
app.use(helmet());

// CORS configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000', 'http://localhost:5000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));

// Body parser middleware
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));

// ============================================
// STATIC FILES
// ============================================

// Serve static files from parent directory
const staticPath = path.join(__dirname, '..');
app.use(express.static(staticPath));

// ============================================
// API ROUTES
// ============================================

// Import auth routes
const authRoutes = require('./routes/auth');

// API prefix
const apiPrefix = '/api/auth';

// Register routes
app.use(apiPrefix, authRoutes);

// ============================================
// BASIC ROUTES
// ============================================

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Box Bite Authentication Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API status
app.get('/api/status', (req, res) => {
  res.status(200).json({
    success: true,
    server: 'operational',
    database: 'sqlite3',
    version: '1.0.0',
    uptime: process.uptime()
  });
});

// ============================================
// SERVE HTML PAGES
// ============================================

// Root path serves login page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'login.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'login.html'));
});

app.get('/customer-register', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'customer-register.html'));
});

app.get('/provider-register', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'provider-register.html'));
});

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    path: req.path,
    method: req.method
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);

  // Handle JSON parsing errors
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON in request body'
    });
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// ============================================
// SERVER STARTUP
// ============================================

const server = app.listen(PORT, HOST, () => {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║  🍱 BOX BITE AUTHENTICATION SERVER   ║');
  console.log('╚════════════════════════════════════════╝\n');
  
  console.log(`✓ Server running at: http://${HOST}:${PORT}`);
  console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`✓ API Endpoints: http://${HOST}:${PORT}/api/auth\n`);

  console.log('📋 Available Endpoints:');
  console.log('  POST   /api/auth/register      - Register (customer/provider)');
  console.log('  POST   /api/auth/login         - Login');
  console.log('  GET    /api/auth/profile       - Get user profile (requires auth)');
  console.log('  POST   /api/auth/logout        - Logout');
  console.log('  POST   /api/auth/forgot-password - Request password reset');
  console.log('  POST   /api/auth/verify-email  - Verify email\n');

  console.log('🌐 Frontend Pages:');
  console.log(`  http://${HOST}:${PORT}/login`);
  console.log(`  http://${HOST}:${PORT}/customer-register`);
  console.log(`  http://${HOST}:${PORT}/provider-register\n`);
});

// ============================================
// GRACEFUL SHUTDOWN
// ============================================

process.on('SIGTERM', () => {
  console.log('\n✓ SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('✓ HTTP server closed');
    db.close((err) => {
      if (err) console.error('Database close error:', err);
      else console.log('✓ Database connection closed');
      process.exit(0);
    });
  });
});

process.on('SIGINT', () => {
  console.log('\n✓ SIGINT signal received: closing HTTP server');
  server.close(() => {
    console.log('✓ HTTP server closed');
    db.close((err) => {
      if (err) console.error('Database close error:', err);
      else console.log('✓ Database connection closed');
      process.exit(0);
    });
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

module.exports = app;

// ============================================
// HELPER FUNCTIONS
// ============================================

// Load subscriptions from file
function loadSubscriptions() {
    try {
        const data = fs.readFileSync(subscriptionsFile, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error loading subscriptions:', error);
        return [];
    }
}

// Save subscriptions to file
function saveSubscriptions(subscriptions) {
    try {
        fs.writeFileSync(subscriptionsFile, JSON.stringify(subscriptions, null, 2));
        return true;
    } catch (error) {
        console.error('Error saving subscriptions:', error);
        return false;
    }
}

// Validate subscription data
function validateSubscription(data) {
    const errors = {};

    // Validate full name
    if (!data.fullName || data.fullName.trim().length < 2) {
        errors.fullName = 'Full name must be at least 2 characters';
    }

    // Validate email
    if (!data.email || !validator.isEmail(data.email)) {
        errors.email = 'Invalid email address';
    }

    // Validate phone
    if (!data.phone || !validator.isMobilePhone(data.phone, 'any', { strictMode: false })) {
        errors.phone = 'Invalid phone number';
    }

    // Validate address
    if (!data.address || data.address.trim().length < 10) {
        errors.address = 'Address must be at least 10 characters';
    }

    // Validate plan
    const validPlans = ['Starter', 'Family', 'Premium'];
    if (!data.selectedPlan || !validPlans.includes(data.selectedPlan)) {
        errors.selectedPlan = 'Invalid plan selected';
    }

    // Validate start date
    if (!data.startDate) {
        errors.startDate = 'Start date is required';
    } else {
        const startDate = new Date(data.startDate);
        const today = new Date();
        if (startDate < today) {
            errors.startDate = 'Start date cannot be in the past';
        }
    }

    // Validate terms
    if (!data.terms) {
        errors.terms = 'You must agree to terms and conditions';
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
}

// Generate subscription ID
function generateSubscriptionId() {
    return 'SUB-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
}

// Get plan price
function getPlanPrice(plan) {
    const prices = {
        'Starter': 2999,
        'Family': 5999,
        'Premium': 8999
    };
    return prices[plan] || 0;
}

// ============================================
// CHAT HELPER FUNCTIONS
// ============================================

// Load chats from file
function loadChats() {
    try {
        const data = fs.readFileSync(chatsFile, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error loading chats:', error);
        return [];
    }
}

// Save chats to file
function saveChats(chats) {
    try {
        fs.writeFileSync(chatsFile, JSON.stringify(chats, null, 2));
        return true;
    } catch (error) {
        console.error('Error saving chats:', error);
        return false;
    }
}

// Generate conversation ID
function generateConversationId() {
    return 'CONV-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
}

// Random food provider names
const providerNames = [
    'Rajesh Kumar',
    'Priya Singh',
    'Anil Sharma',
    'Divya Patel',
    'Vikram Nair',
    'Sneha Gupta',
    'Arjun Verma',
    'Neha Bhat',
    'Rohan Desai',
    'Pooja Iyer'
];

// Random greeting messages
const sampleMessages = [
    'Hi! I\'m ready to prepare your meal anytime.',
    'What meals would you like to order this week?',
    'I have special biryani ready today!',
    'Your previous order was amazing. Want to repeat?',
    'I can customize any meal for dietary preferences.',
    'Fresh ingredients arrived this morning.',
    'Our paneer tikka is very popular this season.',
    'Feel free to ask for any modifications.',
    'Happy to prepare your favorite meal!',
    'Quality and hygiene are my top priority.'
];

// Generate random chat members
function generateRandomChatMembers() {
    const chats = [];
    const providerCount = 5 + Math.floor(Math.random() * 5); // 5-10 random providers

    for (let i = 0; i < providerCount; i++) {
        const provider = providerNames[Math.floor(Math.random() * providerNames.length)];
        const messageCount = 2 + Math.floor(Math.random() * 4); // 2-5 messages
        const messages = [];

        for (let j = 0; j < messageCount; j++) {
            messages.push({
                id: 'MSG-' + Date.now() + '-' + j,
                sender: j % 2 === 0 ? 'provider' : 'customer',
                text: sampleMessages[Math.floor(Math.random() * sampleMessages.length)],
                timestamp: new Date(Date.now() - (messageCount - j) * 3600000).toISOString()
            });
        }

        chats.push({
            id: generateConversationId(),
            customerName: 'You',
            providerName: provider,
            createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 3600000).toISOString(),
            updatedAt: new Date(Date.now() - Math.random() * 1 * 24 * 3600000).toISOString(),
            messages: messages
        });
    }

    return chats;
}

// Generate specified number of random conversations
function generateRandomConversations(count) {
    const chats = [];
    for (let i = 0; i < count; i++) {
        const provider = providerNames[Math.floor(Math.random() * providerNames.length)];
        const messageCount = 1 + Math.floor(Math.random() * 4); // 1-4 messages
        const messages = [];

        for (let j = 0; j < messageCount; j++) {
            messages.push({
                id: 'MSG-' + Date.now() + '-' + i + '-' + j,
                sender: j % 2 === 0 ? 'provider' : 'customer',
                text: sampleMessages[Math.floor(Math.random() * sampleMessages.length)],
                timestamp: new Date(Date.now() - (messageCount - j) * 3600000).toISOString()
            });
        }

        chats.push({
            id: generateConversationId(),
            customerName: 'You',
            providerName: provider,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            messages: messages
        });
    }

    return chats;
}

// Initialize random chats if file is empty
function initializeRandomChats() {
    try {
        const data = fs.readFileSync(chatsFile, 'utf8');
        const chats = JSON.parse(data);
        
        if (chats.length === 0) {
            const randomChats = generateRandomChatMembers();
            saveChats(randomChats);
            console.log(`Initialized ${randomChats.length} random chat conversations`);
        }
    } catch (error) {
        const randomChats = generateRandomChatMembers();
        saveChats(randomChats);
        console.log(`Initialized ${randomChats.length} random chat conversations`);
    }
}

// ============================================
// API ROUTES
// ============================================

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Box Bite backend is running!' });
});

// Subscribe endpoint
app.post('/api/subscribe', (req, res) => {
    try {
        const subscriptionData = req.body;

        // Validate subscription data
        const validation = validateSubscription(subscriptionData);
        if (!validation.isValid) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: validation.errors
            });
        }

        // Create subscription object
        const subscription = {
            id: generateSubscriptionId(),
            fullName: subscriptionData.fullName.trim(),
            email: subscriptionData.email.trim().toLowerCase(),
            phone: subscriptionData.phone,
            address: subscriptionData.address.trim(),
            selectedPlan: subscriptionData.selectedPlan,
            meals: subscriptionData.meals || [],
            startDate: subscriptionData.startDate,
            monthlyPrice: getPlanPrice(subscriptionData.selectedPlan),
            status: 'active',
            createdAt: new Date().toISOString(),
            nextBillingDate: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString()
        };

        // Load existing subscriptions
        let subscriptions = loadSubscriptions();

        // Check for duplicate email
        const existingSubscription = subscriptions.find(sub => sub.email === subscription.email);
        if (existingSubscription) {
            return res.status(409).json({
                success: false,
                message: 'A subscription with this email already exists'
            });
        }

        // Add new subscription
        subscriptions.push(subscription);

        // Save to file
        const saved = saveSubscriptions(subscriptions);
        if (!saved) {
            return res.status(500).json({
                success: false,
                message: 'Failed to save subscription'
            });
        }

        // Send confirmation response
        res.status(201).json({
            success: true,
            message: 'Subscription created successfully!',
            subscriptionId: subscription.id,
            subscription: {
                id: subscription.id,
                plan: subscription.selectedPlan,
                price: subscription.monthlyPrice,
                startDate: subscription.startDate
            },
            emailConfirmation: `Confirmation sent to ${subscription.email}`
        });

        // Log subscription
        console.log(`[${new Date().toISOString()}] New subscription: ${subscription.id} - ${subscription.fullName} (${subscription.selectedPlan})`);

    } catch (error) {
        console.error('Error processing subscription:', error);
        res.status(500).json({
            success: false,
            message: 'Error processing subscription. Please try again.'
        });
    }
});

// Get all subscriptions (admin endpoint)
app.get('/api/admin/subscriptions', (req, res) => {
    try {
        // In production, this should require authentication
        const subscriptions = loadSubscriptions();
        res.json({
            success: true,
            count: subscriptions.length,
            subscriptions: subscriptions
        });
    } catch (error) {
        console.error('Error fetching subscriptions:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching subscriptions'
        });
    }
});

// Get subscription by ID
app.get('/api/subscription/:id', (req, res) => {
    try {
        const subscriptions = loadSubscriptions();
        const subscription = subscriptions.find(sub => sub.id === req.params.id);

        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: 'Subscription not found'
            });
        }

        res.json({
            success: true,
            subscription: subscription
        });
    } catch (error) {
        console.error('Error fetching subscription:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching subscription'
        });
    }
});

// Cancel subscription
app.post('/api/subscription/:id/cancel', (req, res) => {
    try {
        let subscriptions = loadSubscriptions();
        const index = subscriptions.findIndex(sub => sub.id === req.params.id);

        if (index === -1) {
            return res.status(404).json({
                success: false,
                message: 'Subscription not found'
            });
        }

        // Update subscription status
        subscriptions[index].status = 'cancelled';
        subscriptions[index].cancelledAt = new Date().toISOString();

        // Save changes
        const saved = saveSubscriptions(subscriptions);
        if (!saved) {
            return res.status(500).json({
                success: false,
                message: 'Failed to cancel subscription'
            });
        }

        res.json({
            success: true,
            message: 'Subscription cancelled successfully'
        });

        console.log(`[${new Date().toISOString()}] Subscription cancelled: ${req.params.id}`);

    } catch (error) {
        console.error('Error cancelling subscription:', error);
        res.status(500).json({
            success: false,
            message: 'Error cancelling subscription'
        });
    }
});

// Update subscription (change plan or meals)
app.put('/api/subscription/:id', (req, res) => {
    try {
        let subscriptions = loadSubscriptions();
        const index = subscriptions.findIndex(sub => sub.id === req.params.id);

        if (index === -1) {
            return res.status(404).json({
                success: false,
                message: 'Subscription not found'
            });
        }

        const updateData = req.body;

        // Update allowed fields
        if (updateData.selectedPlan) {
            subscriptions[index].selectedPlan = updateData.selectedPlan;
            subscriptions[index].monthlyPrice = getPlanPrice(updateData.selectedPlan);
        }

        if (updateData.meals) {
            subscriptions[index].meals = updateData.meals;
        }

        if (updateData.address) {
            subscriptions[index].address = updateData.address;
        }

        subscriptions[index].updatedAt = new Date().toISOString();

        // Save changes
        const saved = saveSubscriptions(subscriptions);
        if (!saved) {
            return res.status(500).json({
                success: false,
                message: 'Failed to update subscription'
            });
        }

        res.json({
            success: true,
            message: 'Subscription updated successfully',
            subscription: subscriptions[index]
        });

        console.log(`[${new Date().toISOString()}] Subscription updated: ${req.params.id}`);

    } catch (error) {
        console.error('Error updating subscription:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating subscription'
        });
    }
});

// Process payment (mock payment)
app.post('/api/payment/process', (req, res) => {
    try {
        const { subscriptionId, amount, cardNumber } = req.body;

        // Validate payment data
        if (!subscriptionId || !amount || !cardNumber) {
            return res.status(400).json({
                success: false,
                message: 'Missing required payment information'
            });
        }

        // Mock payment processing
        const isSuccessful = Math.random() > 0.05; // 95% success rate for demo

        if (isSuccessful) {
            res.json({
                success: true,
                message: 'Payment processed successfully',
                transactionId: 'TXN-' + Date.now(),
                amount: amount,
                subscriptionId: subscriptionId
            });
            console.log(`[${new Date().toISOString()}] Payment processed: ${subscriptionId}`);
        } else {
            res.status(400).json({
                success: false,
                message: 'Payment failed. Please try again.'
            });
        }
    } catch (error) {
        console.error('Error processing payment:', error);
        res.status(500).json({
            success: false,
            message: 'Error processing payment'
        });
    }
});

// Contact/Support endpoint
app.post('/api/contact', (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        // Validate contact data
        if (!name || !email || !subject || !message) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        if (!validator.isEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email address'
            });
        }

        // Save contact message
        const contactMessage = {
            id: 'MSG-' + Date.now(),
            name: name.trim(),
            email: email.trim(),
            subject: subject.trim(),
            message: message.trim(),
            receivedAt: new Date().toISOString()
        };

        const messagesFile = path.join(dataDir, 'messages.json');
        let messages = [];

        if (fs.existsSync(messagesFile)) {
            try {
                messages = JSON.parse(fs.readFileSync(messagesFile, 'utf8'));
            } catch (e) {
                messages = [];
            }
        }

        messages.push(contactMessage);
        fs.writeFileSync(messagesFile, JSON.stringify(messages, null, 2));

        res.json({
            success: true,
            message: 'Message received successfully! We will get back to you soon.'
        });

        console.log(`[${new Date().toISOString()}] New contact message from ${name} (${email})`);

    } catch (error) {
        console.error('Error processing contact message:', error);
        res.status(500).json({
            success: false,
            message: 'Error sending message. Please try again.'
        });
    }
});

// Statistics endpoint
app.get('/api/admin/statistics', (req, res) => {
    try {
        const subscriptions = loadSubscriptions();

        const stats = {
            totalSubscriptions: subscriptions.length,
            activeSubscriptions: subscriptions.filter(s => s.status === 'active').length,
            cancelledSubscriptions: subscriptions.filter(s => s.status === 'cancelled').length,
            planDistribution: {
                starter: subscriptions.filter(s => s.selectedPlan === 'Starter').length,
                family: subscriptions.filter(s => s.selectedPlan === 'Family').length,
                premium: subscriptions.filter(s => s.selectedPlan === 'Premium').length
            },
            totalRevenue: subscriptions
                .filter(s => s.status === 'active')
                .reduce((sum, s) => sum + (s.monthlyPrice || 0), 0),
            recentSubscriptions: subscriptions.slice(-5).reverse()
        };

        res.json({
            success: true,
            statistics: stats
        });
    } catch (error) {
        console.error('Error fetching statistics:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching statistics'
        });
    }
});

// Serve index.html for any unmatched routes (for SPA)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'index.html'));
});

// ============================================
// CHAT ROUTES
// ============================================

// Get all conversations
app.get('/api/chat/conversations', (req, res) => {
    try {
        const chats = loadChats();
        res.json(chats);
    } catch (error) {
        console.error('Error fetching conversations:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching conversations'
        });
    }
});

// Create new conversation
app.post('/api/chat/conversations', (req, res) => {
    try {
        const { customerName, providerName } = req.body;

        if (!customerName || !providerName) {
            return res.status(400).json({
                success: false,
                message: 'Customer name and provider name are required'
            });
        }

        const chats = loadChats();
        const newConversation = {
            id: generateConversationId(),
            customerName: customerName,
            providerName: providerName,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            messages: []
        };

        chats.push(newConversation);
        saveChats(chats);

        res.status(201).json(newConversation);
    } catch (error) {
        console.error('Error creating conversation:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating conversation'
        });
    }
});

// Generate N random conversations (admin/demo)
app.post('/api/chat/generate', (req, res) => {
    try {
        const count = parseInt(req.query.count || req.body.count, 10) || 10;
        if (count <= 0 || count > 200) return res.status(400).json({ success: false, message: 'Invalid count' });

        const chats = loadChats();
        const newChats = generateRandomConversations(count);
        newChats.forEach(c => chats.push(c));
        saveChats(chats);

        res.status(201).json({ success: true, created: newChats.length, conversations: newChats });
    } catch (error) {
        console.error('Error generating conversations:', error);
        res.status(500).json({ success: false, message: 'Error generating conversations' });
    }
});

// Get specific conversation
app.get('/api/chat/conversations/:id', (req, res) => {
    try {
        const chats = loadChats();
        const conversation = chats.find(chat => chat.id === req.params.id);

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: 'Conversation not found'
            });
        }

        res.json(conversation);
    } catch (error) {
        console.error('Error fetching conversation:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching conversation'
        });
    }
});

// Send message in conversation
app.post('/api/chat/conversations/:id/messages', (req, res) => {
    try {
        const { sender, text, customerName } = req.body;

        if (!sender || !text) {
            return res.status(400).json({
                success: false,
                message: 'Sender and message text are required'
            });
        }

        let chats = loadChats();
        const conversationIndex = chats.findIndex(chat => chat.id === req.params.id);

        if (conversationIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Conversation not found'
            });
        }

        const newMessage = {
            id: 'MSG-' + Date.now(),
            sender: sender,
            text: text,
            timestamp: new Date().toISOString()
        };

        chats[conversationIndex].messages.push(newMessage);
        chats[conversationIndex].updatedAt = new Date().toISOString();

        saveChats(chats);

        res.status(201).json({
            success: true,
            message: newMessage,
            conversation: chats[conversationIndex]
        });

        console.log(`[${new Date().toISOString()}] Message sent in conversation: ${req.params.id}`);
    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({
            success: false,
            message: 'Error sending message'
        });
    }
});

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Resource not found'
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        message: 'An error occurred. Please try again later.'
    });
});

// ============================================
// START SERVER
// ============================================

// Initialize random chat members
initializeRandomChats();

app.listen(PORT, () => {
    console.log(`
    ╔════════════════════════════════════════╗
    ║  BOX BITE - Food Subscription Service  ║
    ║  Backend Server Running                ║
    ╚════════════════════════════════════════╝
    
    📍 Server: http://localhost:${PORT}
    🍽️  Frontend: http://localhost:${PORT}
    🔌 API Routes:
       - POST /api/subscribe - Create subscription
       - GET /api/admin/subscriptions - View all subscriptions
       - GET /api/subscription/:id - Get specific subscription
       - POST /api/payment/process - Process payment
       - POST /api/contact - Send contact message
       - GET /api/admin/statistics - View statistics
    
    Active at: ${new Date().toISOString()}
    `);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n✋ Server shutting down gracefully...');
    process.exit(0);
});

module.exports = app;

