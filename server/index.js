require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const app = express();
mongoose.connect(process.env.MONGO_URI).then(() => {console.log("MongoDB connected successfully")})
.catch((err) => {console.log("MongoDB connection failed", err.message)});
app.get('/', (req, res) => {res.send('SplitEasy is running!')});
app.listen(5000, () => {console.log("The Backend express server is running on port 5000")});

