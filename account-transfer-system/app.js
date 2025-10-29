require('dotenv').config({ path: './config.env' });
const express = require('express');
const jwt = require('jsonwebtoken');
const authenticateJWT = require('./security/jwtAuth'); // Updated folder path

const app = express();
app.use(express.json());

// Dummy users database
let users = [
  { id: 1, username: 'alice', password: 'password123', balance: 1000 },
  { id: 2, username: 'bob', password: 'securepass', balance: 500 },
];

// Login route to get JWT
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign(
    { id: user.id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
  res.json({ token });
});

// Get account balance
app.get('/balance', authenticateJWT, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  res.json({ username: user.username, balance: user.balance });
});

// Transfer money
app.post('/transfer', authenticateJWT, (req, res) => {
  const { toUsername, amount } = req.body;
  const sender = users.find(u => u.id === req.user.id);
  const receiver = users.find(u => u.username === toUsername);

  if (!receiver) return res.status(404).json({ error: 'Receiver not found' });
  if (sender.balance < amount) return res.status(400).json({ error: 'Insufficient balance' });

  sender.balance -= amount;
  receiver.balance += amount;

  res.json({
    message: `Transferred $${amount} from ${sender.username} to ${receiver.username}`,
    senderBalance: sender.balance,
    receiverBalance: receiver.balance
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
