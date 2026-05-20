const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Connect to SQLite database (stored in a file)
const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    
    // Initialize tables
    db.serialize(() => {
      // Create URLs table
      db.run(`
        CREATE TABLE IF NOT EXISTS urls (
          id TEXT PRIMARY KEY,
          originalUrl TEXT NOT NULL,
          createdAt INTEGER NOT NULL,
          password TEXT,
          expiresAt INTEGER
        )
      `);

      // Add columns if they don't exist (for existing databases)
      db.run(`ALTER TABLE urls ADD COLUMN password TEXT`, (err) => {
        // Ignore errors if column already exists
      });
      db.run(`ALTER TABLE urls ADD COLUMN expiresAt INTEGER`, (err) => {
        // Ignore errors if column already exists
      });

      // Create Clicks table
      db.run(`
        CREATE TABLE IF NOT EXISTS clicks (
          id TEXT PRIMARY KEY,
          linkId TEXT NOT NULL,
          timestamp INTEGER NOT NULL,
          FOREIGN KEY (linkId) REFERENCES urls (id) ON DELETE CASCADE
        )
      `);
    });
  }
});

module.exports = db;
