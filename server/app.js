import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import workflowRoutes from './routes/workflowRoutes.js';
import { requireAuth } from './middleware/requireAuth.js';

const app = express();
const allowedOrigins = process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map(value => value.trim()) : null;
app.use(cors({
  origin(origin, callback) {
    if (!origin || !allowedOrigins || allowedOrigins.includes(origin) || origin === 'http://localhost:5173') return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS.'));
  }
}));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'WebIntentOS API' }));
app.use('/api/auth', authRoutes);
app.use('/api/workflows', requireAuth, workflowRoutes);
app.use((error, _req, res, _next) => {
  console.error('API error:', error.message);
  const status = Number(error.status) || 500;
  res.status(status).json({ error: status >= 500 ? 'Server error. Check database and environment configuration.' : error.message });
});
export default app;
