import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import workflowRoutes from './routes/workflowRoutes.js';
import datasetRoutes from './routes/datasetRoutes.js';

const app = express();
const allowedOrigins = (process.env.CLIENT_URL || '').split(',').map(value => value.trim()).filter(Boolean);
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin) || origin === 'http://localhost:5173' || origin === 'https://web-intent-os-9tdw.vercel.app') return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS.'));
  }
}));
app.use(express.json({ limit: '5mb' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'WebIntentOS API' }));
app.use('/api/auth', authRoutes);
app.use('/api/workflows', workflowRoutes);
app.use('/api/datasets', datasetRoutes);
app.use((error, _req, res, _next) => {
  console.error('API error:', error.message);
  const status = Number(error.status) || 500;
  res.status(status).json({ error: status >= 500 ? 'Server error. Check database and environment configuration.' : error.message });
});
export default app;
