/**
 * Database Configuration and Initialization
 * Uses SQLite3 for data persistence
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Database file path
const dbPath = path.join(__dirname, '../data/boxbite.db');

// Ensure data directory exists
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Create or open database
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database connection error:', err.message);
    process.exit(1);
  } else {
    console.log('✓ Connected to SQLite database at:', dbPath);
  }
});

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

/**
 * Initialize database tables
 */
function initializeTables() {
  // Customers table
  db.run(`
    CREATE TABLE IF NOT EXISTS customers (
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
  `, (err) => {
    if (err) console.error('Error creating customers table:', err.message);
    else console.log('✓ Customers table initialized');
  });

  // Providers table
  db.run(`
    CREATE TABLE IF NOT EXISTS providers (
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
      verification_token TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      last_login TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Error creating providers table:', err.message);
    else console.log('✓ Providers table initialized');
  });

  // Sessions table (for tracking login sessions)
  db.run(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      user_type TEXT NOT NULL,
      token TEXT UNIQUE NOT NULL,
      ip_address TEXT,
      user_agent TEXT,
      expires_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES customers(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) console.error('Error creating sessions table:', err.message);
    else console.log('✓ Sessions table initialized');
  });

  // Login attempts table (for security/rate limiting)
  db.run(`
    CREATE TABLE IF NOT EXISTS login_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL,
      user_type TEXT NOT NULL,
      ip_address TEXT,
      success INTEGER DEFAULT 0,
      attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Error creating login_attempts table:', err.message);
    else console.log('✓ Login attempts table initialized');
  });

  // Password reset tokens table
  db.run(`
    CREATE TABLE IF NOT EXISTS password_resets (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      user_type TEXT NOT NULL,
      token TEXT UNIQUE NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Error creating password_resets table:', err.message);
    else console.log('✓ Password resets table initialized');
  });

  // Create indexes for better query performance
  db.run('CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email)', 
    (err) => {
      if (err) console.error('Error creating customers email index:', err.message);
      else console.log('✓ Customers email index created');
    });

  db.run('CREATE INDEX IF NOT EXISTS idx_providers_business_email ON providers(business_email)',
    (err) => {
      if (err) console.error('Error creating providers email index:', err.message);
      else console.log('✓ Providers email index created');
    });

  db.run('CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id)',
    (err) => {
      if (err) console.error('Error creating sessions user_id index:', err.message);
      else console.log('✓ Sessions user_id index created');
    });

  db.run('CREATE INDEX IF NOT EXISTS idx_login_attempts_email ON login_attempts(email)',
    (err) => {
      if (err) console.error('Error creating login_attempts email index:', err.message);
      else console.log('✓ Login attempts email index created');
    });
}

/**
 * Execute query with promisified interface
 */
function query(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

/**
 * Execute single row query
 */
function getOne(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

/**
 * Execute write query (insert, update, delete)
 */
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

/**
 * Close database connection
 */
function closeDatabase() {
  return new Promise((resolve, reject) => {
    db.close((err) => {
      if (err) reject(err);
      else {
        console.log('✓ Database connection closed');
        resolve();
      }
    });
  });
}

// Initialize tables on startup
initializeTables();

module.exports = {
  db,
  query,
  getOne,
  run,
  closeDatabase
};
