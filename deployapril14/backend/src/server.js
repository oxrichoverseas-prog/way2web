const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');
const config = require('./config');
const { connectDB } = require('./config/database');

// Import models to register associations
require('./models');

const app = express();

// Trust proxy for rate limiting behind Nginx/aaPanel
app.set('trust proxy', 1);

// Security
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  crossOriginEmbedderPolicy: false,
}));
app.use(cors({
  origin: config.nodeEnv === 'production'
    ? [config.frontendUrl, 'http://localhost:3000']
    : config.frontendUrl,
  credentials: true,
}));
app.use(compression());

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 2000, message: { success: false, message: 'Too many requests.' } });
app.use('/api/', limiter);

// Parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logging
if (config.nodeEnv === 'development') app.use(morgan('dev'));

// Static files (with CORS headers for cross-origin image access)
app.use('/uploads', (req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
}, express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/universities', require('./routes/universities'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/documents', require('./routes/documents'));
app.use('/api/crm', require('./routes/crm'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/master-applications', require('./routes/masterApplications'));
app.use('/api/consultations', require('./routes/consultations'));
app.use('/api/coupons', require('./routes/coupons'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/agent-auth', require('./routes/agentAuth'));
app.use('/api/agent', require('./routes/agent'));
app.use('/api/predictor', require('./routes/predictor'));
app.use('/api/whatsapp', require('./routes/whatsapp'));

// Public settings (currency, platform name, etc.) — no auth required
app.get('/api/settings/public', async (req, res) => {
  try {
    const { Setting } = require('./models');
    const settings = await Setting.findAll({ where: { category: 'general' } });
    const result = {};
    settings.forEach(s => { result[s.key] = s.value; });
    res.json({ success: true, data: result });
  } catch (error) {
    res.json({ success: true, data: { currency: 'INR' } }); // fallback
  }
});

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error.' });
});

app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found.' }));

// Start server
const startServer = async () => {
  await connectDB();
  app.listen(config.port, () => {
    console.log(`🚀 Way2Vidyalaya API running on port ${config.port}`);
    console.log(`📡 Environment: ${config.nodeEnv}`);
  });
};

startServer();

module.exports = app;
