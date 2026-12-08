const express = require('express');
const cors = require('cors');

const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');

const app = express();

// 1. Global middleware: requestLogger runs first so it sees every request
app.use(requestLogger);
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

// 2. Routes (all under /api/v1)
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ success: true, message: 'MediSlot API is running' });
});
app.use('/api/v1/auth', authRoutes);

// 3. Unknown routes -> 404, then the global error handler (always last)
app.use(notFound);
app.use(errorHandler);

module.exports = app;
