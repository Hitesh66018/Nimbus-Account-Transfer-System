require('dotenv').config();
const express = require('express');
const jwt = require('jsonwebtoken');
const authenticateJWT = require('./middleware/auth');

const app = express();
app.use(express.json());

// Dummy users database
const users = [
  { id: 1, username: 'alice', password: 'password123', role: 'customer' },
  { id: 2, username: 'bob', password: 'securepass', role: 'customer' }
];

// Login route to generate JWT
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);

  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ token });
});

// Protected route: view account info
app.get('/account', authenticateJWT, (req, res) => {
  res.json({ message: `Hello ${req.user.username}, this is your account info.` });
});

// Protected route: transfer money
app.post('/transfer', authenticateJWT, (req, res) => {
  const { amount, to } = req.body;
  res.json({ message: `Transferred $${amount} to account ${to} by ${req.user.username}` });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
