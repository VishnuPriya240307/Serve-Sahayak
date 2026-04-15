const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/storage', express.static(path.join(__dirname, 'storage')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/schemes', require('./routes/schemes'));
app.use('/api/wallet', require('./routes/wallet'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/chatbot', require('./routes/chatbot'));
app.use('/api/translate', require('./routes/translate'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// Required for Vercel Serverless
module.exports = app;
