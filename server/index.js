require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');

const groupRoutes = require('./routes/groupRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();
const port = process.env.PORT || 5000;

// CORS configuration
app.use((req, res, next) => {
  const allowedOrigin = process.env.CLIENT_URL || process.env.CLIENT_ORIGIN || 'http://localhost:5173';

  res.vary('Origin');
  if (req.headers.origin === allowedOrigin.replace(/\/$/, '')) {
    res.header('Access-Control-Allow-Origin', req.headers.origin);
  }
  res.header(
    'Access-Control-Allow-Methods',
    'GET,POST,PUT,DELETE,OPTIONS'
  );
  res.header(
    'Access-Control-Allow-Headers',
    'Content-Type,Authorization'
  );

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

app.use(express.json());

// Home route
app.get('/', (req, res) => {
  res.send('SplitEasy is running!');
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/groups', groupRoutes);

// Error handling
app.use((error, req, res, next) => {
  if (
    error instanceof SyntaxError &&
    error.status === 400 &&
    'body' in error
  ) {
    return res.status(400).json({
      message: 'Request body must contain valid JSON.'
    });
  }

  console.error(error);

  return res.status(500).json({
    message: 'Something went wrong. Please try again.'
  });
});

// Database connection
async function start() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing. Add it to server/.env.');
  }

  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing. Add it to server/.env.');
  }

  await mongoose.connect(process.env.MONGO_URI);

  console.log('MongoDB connected successfully');

  app.listen(port, () => {
    console.log(`SplitEasy API listening on port ${port}`);
  });
}

if (require.main === module) {
  start().catch(error => {
    console.error('Unable to start SplitEasy API:', error.message);
    process.exitCode = 1;
  });
}

module.exports = app;
