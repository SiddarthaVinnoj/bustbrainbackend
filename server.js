require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const formRoutes = require('./routes/formRoutes');
const responseRoutes = require('./routes/responseRoutes');
const webhookRoutes = require('./routes/webhookRoutes');

const app = express();
app.use(express.json());

app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

app.use('/api/forms', formRoutes);
app.use('/api/forms', responseRoutes);

app.use('/api/webhooks', express.raw({ type: 'application/json' }));
app.use('/api/webhooks', webhookRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
