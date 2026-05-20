const express = require('express');
const cors = require('cors');
const db = require('./db');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Helper function to generate a random 6-character string
const generateId = () => crypto.randomBytes(3).toString('hex');

// 1. Shorten a URL
app.post('/api/shorten', (req, res) => {
  const { originalUrl, customAlias, password, expiresAt } = req.body;
  
  if (!originalUrl) {
    return res.status(400).json({ error: 'originalUrl is required' });
  }

  const id = customAlias || generateId();

  // Check if alias exists
  db.get('SELECT id FROM urls WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (row) return res.status(409).json({ error: 'Alias already exists' });

    const createdAt = Date.now();
    const formattedUrl = originalUrl.startsWith('http') ? originalUrl : `https://${originalUrl}`;

    db.run(
      'INSERT INTO urls (id, originalUrl, createdAt, password, expiresAt) VALUES (?, ?, ?, ?, ?)',
      [id, formattedUrl, createdAt, password || null, expiresAt || null],
      function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id, originalUrl: formattedUrl, createdAt, hasPassword: !!password, expiresAt });
      }
    );
  });
});

// 2. Get Stats for Dashboard
app.get('/api/stats', (req, res) => {
  db.all('SELECT * FROM urls', [], (err, urls) => {
    if (err) return res.status(500).json({ error: err.message });
    
    db.all('SELECT * FROM clicks', [], (err, clicks) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ urls, clicks });
    });
  });
});

// 3. Delete a link
app.delete('/api/links/:code', (req, res) => {
  const { code } = req.params;
  // SQLite with ON DELETE CASCADE needs foreign_keys PRAGMA enabled, 
  // but just to be safe we'll delete clicks manually first
  db.run('DELETE FROM clicks WHERE linkId = ?', [code], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    
    db.run('DELETE FROM urls WHERE id = ?', [code], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Link not found' });
      res.json({ success: true });
    });
  });
});

// 4. Clear all links
app.delete('/api/links', (req, res) => {
  db.run('DELETE FROM clicks', [], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    
    db.run('DELETE FROM urls', [], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    });
  });
});

// 5. Clear all clicks
app.delete('/api/clicks', (req, res) => {
  db.run('DELETE FROM clicks', [], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// 6. The Redirect Endpoint (Must be last so it doesn't catch /api routes)
app.get('/:code', (req, res) => {
  const { code } = req.params;

  db.get('SELECT * FROM urls WHERE id = ?', [code], (err, row) => {
    if (err) return res.status(500).send('Server Error');
    if (!row) return res.status(404).send('Short link not found');

    // Check expiration
    if (row.expiresAt && Date.now() > row.expiresAt) {
      return res.status(410).send('This link has expired.');
    }

    // Check password
    if (row.password) {
      // Redirect to the frontend unlock page
      return res.redirect(302, `http://localhost:5173/?unlock=${code}`);
    }

    // Log the click
    const clickId = 'click_' + Date.now() + '_' + generateId();
    const timestamp = Date.now();

    db.run(
      'INSERT INTO clicks (id, linkId, timestamp) VALUES (?, ?, ?)',
      [clickId, code, timestamp],
      (err) => {
        if (err) console.error('Error logging click:', err);
        
        // Perform the redirect
        res.redirect(301, row.originalUrl);
      }
    );
  });
});

// 7. Unlock a password protected link
app.post('/api/unlock/:code', (req, res) => {
  const { code } = req.params;
  const { password } = req.body;

  db.get('SELECT * FROM urls WHERE id = ?', [code], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Short link not found' });
    
    // Check expiration
    if (row.expiresAt && Date.now() > row.expiresAt) {
      return res.status(410).json({ error: 'This link has expired.' });
    }

    if (row.password !== password) {
      return res.status(401).json({ error: 'Incorrect password' });
    }

    // Password is correct, log click and return URL
    const clickId = 'click_' + Date.now() + '_' + generateId();
    const timestamp = Date.now();

    db.run(
      'INSERT INTO clicks (id, linkId, timestamp) VALUES (?, ?, ?)',
      [clickId, code, timestamp],
      (err) => {
        if (err) console.error('Error logging click:', err);
        res.json({ originalUrl: row.originalUrl });
      }
    );
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
