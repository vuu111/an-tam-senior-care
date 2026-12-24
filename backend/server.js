require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const seniorRoutes = require('./routes/seniorRoutes');
const shiftRoutes = require('./routes/shiftRoutes');
const requestRoutes = require('./routes/requestRoutes');
const logRoutes = require('./routes/logRoutes');
const reportRoutes = require('./routes/reportRoutes');

const app = express();

connectDB();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN === '*' ? true : (process.env.CORS_ORIGIN || '').split(','),
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    service: 'An Tam Senior Care REST API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Public mobile app / APK metadata
app.get('/api/app/info', (req, res) => {
  res.json({
    success: true,
    data: {
      name: 'An Tâm Senior Care',
      version: '1.0.0',
      platform: 'Android (React Native / Expo)',
      packageName: 'vn.antam.seniorcare',
      minAndroid: '8.0',
      apkUrl: process.env.APK_DOWNLOAD_URL || '',
      githubUrl: 'https://github.com/vuu111/an-tam-senior-care',
    },
  });
});

// MVC REST API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/seniors', seniorRoutes);
app.use('/api/shifts', shiftRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/reports', reportRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Server] An Tam Senior Care API running on http://localhost:${PORT}`);
});
