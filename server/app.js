import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { connectDB } from './src/config/db.js';
import { env } from './src/config/env.js';
import { errorHandler, notFound } from './src/middleware/error.js';
import { sanitizeRequest } from './src/middleware/sanitize.js';
import adminProviderRoutes from './src/routes/adminProviderRoutes.js';
import adminRoutes from './src/routes/adminRoutes.js';
import authRoutes from './src/routes/authRoutes.js';
import bookingRoutes from './src/routes/bookingRoutes.js';
import notificationRoutes from './src/routes/notificationRoutes.js';
import providerRoutes from './src/routes/providerRoutes.js';
import serviceRoutes from './src/routes/serviceRoutes.js';
import walletRoutes from './src/routes/walletRoutes.js';

const app = express();

app.set('trust proxy', 1);
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      callback(null, !origin || env.clientUrls.includes(origin));
    }
  })
);
app.use(express.json({ limit: '10kb' }));
app.use(morgan('dev'));
app.use(sanitizeRequest);
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Sahulat API is healthy.'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/providers', providerRoutes);
app.use('/api/admin/providers', adminProviderRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
