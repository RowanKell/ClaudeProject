const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'finance.db');
const db = new sqlite3.Database(dbPath);

// Initialize database schema
function initDatabase() {
  db.serialize(() => {
    // Transactions table
    db.run(`
      CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        description TEXT NOT NULL,
        amount REAL NOT NULL,
        category TEXT,
        account TEXT,
        hash TEXT UNIQUE,
        type TEXT CHECK(type IN ('income', 'expense', 'transfer')) DEFAULT 'expense'
      )
    `);

    // Categories table
    db.run(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        type TEXT CHECK(type IN ('income', 'expense', 'savings')) NOT NULL,
        color TEXT DEFAULT '#3B82F6'
      )
    `);

    // Monthly budgets table
    db.run(`
      CREATE TABLE IF NOT EXISTS monthly_budgets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category TEXT NOT NULL,
        month INTEGER NOT NULL,
        year INTEGER NOT NULL,
        amount REAL NOT NULL,
        UNIQUE(category, month, year)
      )
    `);

    // Default budgets table (applies to all months unless overridden)
    db.run(`
      CREATE TABLE IF NOT EXISTS default_budgets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category TEXT UNIQUE NOT NULL,
        amount REAL NOT NULL
      )
    `);

    // Savings pools table
    db.run(`
      CREATE TABLE IF NOT EXISTS savings_pools (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        type TEXT CHECK(type IN ('emergency', 'temporary', 'discretionary')) NOT NULL,
        target_amount REAL,
        current_amount REAL DEFAULT 0,
        description TEXT
      )
    `);

    // Goals table
    db.run(`
      CREATE TABLE IF NOT EXISTS goals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        target_amount REAL NOT NULL,
        target_date TEXT NOT NULL,
        current_saved REAL DEFAULT 0,
        savings_pool_id INTEGER,
        description TEXT,
        FOREIGN KEY (savings_pool_id) REFERENCES savings_pools(id)
      )
    `);

    // Future expenses table
    db.run(`
      CREATE TABLE IF NOT EXISTS future_expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        amount REAL NOT NULL,
        date TEXT NOT NULL,
        category TEXT,
        is_recurring BOOLEAN DEFAULT 0,
        recurrence_pattern TEXT,
        description TEXT
      )
    `);

    // Insert default categories
    const defaultCategories = [
      { name: 'Groceries', type: 'expense', color: '#10B981' },
      { name: 'Dining Out', type: 'expense', color: '#F59E0B' },
      { name: 'Transportation', type: 'expense', color: '#3B82F6' },
      { name: 'Rent/Mortgage', type: 'expense', color: '#EF4444' },
      { name: 'Utilities', type: 'expense', color: '#8B5CF6' },
      { name: 'Entertainment', type: 'expense', color: '#EC4899' },
      { name: 'Healthcare', type: 'expense', color: '#14B8A6' },
      { name: 'Shopping', type: 'expense', color: '#F97316' },
      { name: 'Travel', type: 'expense', color: '#06B6D4' },
      { name: 'Insurance', type: 'expense', color: '#6366F1' },
      { name: 'Subscriptions', type: 'expense', color: '#A855F7' },
      { name: 'Salary', type: 'income', color: '#22C55E' },
      { name: 'Freelance', type: 'income', color: '#84CC16' },
      { name: 'Investment Income', type: 'income', color: '#10B981' },
      { name: 'Other Income', type: 'income', color: '#059669' },
      { name: 'Uncategorized', type: 'expense', color: '#6B7280' },
    ];

    defaultCategories.forEach(cat => {
      db.run(
        'INSERT OR IGNORE INTO categories (name, type, color) VALUES (?, ?, ?)',
        [cat.name, cat.type, cat.color],
        (err) => {
          if (err) console.error('Error inserting category:', cat.name, err);
        }
      );
    });

    console.log('Database initialized successfully');
  });
}

initDatabase();

module.exports = db;
