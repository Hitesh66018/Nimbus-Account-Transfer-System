require('dotenv').config();
const express = require('express');
const logger = require('./middleware/logger');
const authenticate = require('./middleware/auth');

const app = express();
app.use(express.json());

// Apply logger globally
app.use(logger);

// Public route
app.get('/public', (req, res) => {
  res.json({ message: "This is a public route" });
});

// Protected route
app.get('/private', authenticate, (req, res) => {
  res.json({ message: "This is a protected route, token valid!" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
