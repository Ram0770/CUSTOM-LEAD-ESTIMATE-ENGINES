require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration supporting Vercel deployment, local dev, and custom client URLs
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like server-to-server, curl, health checks) or any web origin
    return callback(null, true);
  },
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

// Connect Database
connectDB();

// API Routes
app.use('/api', apiRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'roof-estimator-api', timestamp: new Date() });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint not found.' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('[Server Error]:', err.stack || err);
  res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' ? 'An internal server error occurred.' : err.message
  });
});

app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(` Roof Estimator API Server listening on port ${PORT}`);
  console.log(` Health check: http://localhost:${PORT}/health`);
  console.log(`=================================================`);
});
