require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const expenseRoutes = require('./routes/expenseRoutes');
const peopleRoutes = require('./routes/peopleRoutes');

const app = express();
const port = process.env.PORT || 5000;

app.use((req, res, next) => {
  const allowedOrigin = process.env.CLIENT_ORIGIN || '*';
  res.header('Access-Control-Allow-Origin', allowedOrigin);
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  return next();
});
app.use(express.json());

app.get('/', (req, res) => res.send('SplitEasy is running!'));
app.use('/api/people', peopleRoutes);
app.use('/api/expenses', expenseRoutes);

app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ message: 'Request body must contain valid JSON.' });
  }
  console.error(error);
  return res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

async function start() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing. Add it to server/.env.');
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected successfully');
  app.listen(port, () => console.log(`SplitEasy API listening on port ${port}`));
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Unable to start SplitEasy API:', error.message);
    process.exitCode = 1;
  });
}

module.exports = app;
